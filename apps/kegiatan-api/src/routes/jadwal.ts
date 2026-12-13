import { Router } from 'express'
import { z } from 'zod'
import { authorize, pelaku } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { prisma } from '../utils/prisma.js'
import { catatAudit } from '../services/audit.service.js'
import { created, ok } from '../utils/response.js'
import { keDate, keIso, selisihHari, tanggalValid } from '../domain/kalender.js'
import { jamKeMenit, jamValid, menitKeJam, rencanakanPelaksanaan, tumpangTindih, type TemplatJadwal } from '../domain/jadwal.js'

/**
 * Jadwal ibadah/kebaktian: templat mingguan (jadwal rutin) dan pelaksanaan per tanggal.
 * Dibaca semua pengguna masuk; ditulis admin, sekretariat, dan kepala kantor. Bentrok hanya diperiksa untuk ruangan yang sama pada tanggal yang sama.
 */
export const jadwalRouter = Router()

export const PERAN_KELOLA_JADWAL = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR'] as const
const kelola = authorize(...PERAN_KELOLA_JADWAL)
const boleh = (peran: string): boolean => (PERAN_KELOLA_JADWAL as readonly string[]).includes(peran)

const ip = (req: { ip?: string | undefined }): string | null => req.ip ?? null
const idParam = (v: unknown): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'ID tidak valid')
  return n
}
const kosongJadiNull = (v: unknown): unknown => (typeof v === 'string' && v.trim() === '' ? null : v)
const tgl = z.string().refine(tanggalValid, 'Tanggal harus berformat YYYY-MM-DD dan ada di kalender')
const jam = z.string().refine(jamValid, 'Jam harus berformat HH:MM (00:00 sampai 23:59)')
const MAKS_RENTANG_HARI = 400
const kodeBaru = (): string => `RUTIN-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase()
const KUNCI_RUANGAN = 7001

/** Kunci penasihat per ruangan sampai transaksi selesai: dua permintaan serentak untuk ruangan yang sama dijalankan bergantian, sehingga pemeriksaan bentrok tidak terlewati. */
async function kunciRuangan(tx: { $executeRaw: (q: TemplateStringsArray, ...v: unknown[]) => Promise<unknown> }, ids: number[]): Promise<void> {
  for (const id of [...new Set(ids)].sort((a, b) => a - b)) await tx.$executeRaw`SELECT pg_advisory_xact_lock(${KUNCI_RUANGAN}, ${id})`
}

// ── Bentuk keluaran ──────────────────────────────────────────

const ruanganRef = (r: { id: number; nama: string } | null) => (r ? { id: r.id, nama: r.nama } : null)
const unitRef = (u: { id: number; kode: string; nama: string; singkatan: string | null } | null) => (u ? { id: u.id, kode: u.kode, nama: u.nama, singkatan: u.singkatan } : null)
type PelaksanaanDb = {
  id: number; jadwalRutinId: number | null; tanggal: Date; mulaiMenit: number; selesaiMenit: number; nama: string; tempatLain: string | null
  status: string; diubahManual: boolean; keterangan: string | null; visibilitas: string; pelayan: string | null
  jadwalRutin?: { siaran: boolean } | null
  ruangan: { id: number; nama: string } | null; unit: { id: number; kode: string; nama: string; singkatan: string | null } | null
}
const keJsonPelaksanaan = (p: PelaksanaanDb) => ({
  id: p.id, jadwalRutinId: p.jadwalRutinId, tanggal: keIso(p.tanggal), jamMulai: menitKeJam(p.mulaiMenit), jamSelesai: menitKeJam(p.selesaiMenit),
  nama: p.nama, ruangan: ruanganRef(p.ruangan), tempatLain: p.tempatLain, unit: unitRef(p.unit), status: p.status, diubahManual: p.diubahManual, keterangan: p.keterangan, visibilitas: p.visibilitas,
  pelayan: p.pelayan, siaran: p.jadwalRutin?.siaran ?? false,
})
const pelaksanaanInclude = { ruangan: true, unit: true, jadwalRutin: { select: { siaran: true } } } as const

type RutinDb = {
  id: number; kode: string; nama: string; jenis: string; hari: number; mulaiMenit: number; durasiMenit: number
  berlakuDari: Date; berlakuSampai: Date | null; urutan: number; aktif: boolean; siaran: boolean
  ruangan: { id: number; nama: string; aktif: boolean }; unit: { id: number; kode: string; nama: string; singkatan: string | null } | null
}
const keJsonRutin = (j: RutinDb) => ({
  id: j.id, kode: j.kode, nama: j.nama, jenis: j.jenis, hari: j.hari, jamMulai: menitKeJam(j.mulaiMenit), jamSelesai: menitKeJam(j.mulaiMenit + j.durasiMenit), durasiMenit: j.durasiMenit,
  ruangan: { id: j.ruangan.id, nama: j.ruangan.nama, aktif: j.ruangan.aktif }, unit: unitRef(j.unit),
  berlakuDari: keIso(j.berlakuDari), berlakuSampai: j.berlakuSampai ? keIso(j.berlakuSampai) : null, urutan: j.urutan, aktif: j.aktif, siaran: j.siaran,
})
const rutinInclude = { ruangan: true, unit: true } as const

// ── Jadwal rutin ─────────────────────────────────────────────

jadwalRouter.get('/rutin', async (req, res) => {
  const daftar = await prisma.jadwalRutin.findMany({ include: rutinInclude, orderBy: [{ hari: 'asc' }, { mulaiMenit: 'asc' }, { id: 'asc' }] })
  ok(res, (daftar as RutinDb[]).map(keJsonRutin), { bolehKelola: boleh(pelaku(req).peran) })
})

const rutinSchema = z
  .object({
    nama: z.string().trim().min(2, 'Nama minimal 2 huruf').max(120),
    jenis: z.enum(['IBADAH_UMUM', 'IBADAH_KATEGORIAL', 'LAINNYA']),
    hari: z.number().int().min(0).max(6),
    jamMulai: jam,
    durasiMenit: z.number().int().min(15, 'Durasi minimal 15 menit').max(600, 'Durasi maksimal 600 menit'),
    ruanganId: z.number().int().positive(),
    unitId: z.number().int().positive().nullish(),
    berlakuDari: tgl,
    berlakuSampai: z.preprocess(kosongJadiNull, tgl.nullish()),
    aktif: z.boolean().default(true),
    siaran: z.boolean().optional(),
    urutan: z.number().int().min(0).max(999).default(0),
  })
  .refine((d) => !d.berlakuSampai || d.berlakuSampai >= d.berlakuDari, { message: 'Berlaku sampai tidak boleh sebelum berlaku dari', path: ['berlakuSampai'] })
  .refine((d) => jamKeMenit(d.jamMulai) + d.durasiMenit <= 1440, { message: 'Kebaktian tidak boleh melewati tengah malam', path: ['durasiMenit'] })

async function pastikanRuanganUnit(ruanganId: number | null | undefined, unitId: number | null | undefined, ruanganHarusAktif: boolean): Promise<void> {
  if (ruanganId) {
    const r = await prisma.ruangan.findUnique({ where: { id: ruanganId } })
    if (!r) throw new AppError(400, 'Ruangan tidak ditemukan.')
    if (ruanganHarusAktif && !r.aktif) throw new AppError(400, `Ruangan "${r.nama}" nonaktif.`)
  }
  if (unitId && !(await prisma.unit.findUnique({ where: { id: unitId } }))) throw new AppError(400, 'Unit tidak ditemukan.')
}

async function pastikanTemplatTidakBentrok(d: z.infer<typeof rutinSchema>, selfId?: number): Promise<void> {
  if (!d.aktif) return
  const lain = await prisma.jadwalRutin.findMany({ where: { ruanganId: d.ruanganId, hari: d.hari, aktif: true, ...(selfId ? { NOT: { id: selfId } } : {}) } })
  const a = { mulai: jamKeMenit(d.jamMulai), selesai: jamKeMenit(d.jamMulai) + d.durasiMenit }
  for (const j of lain) {
    const berlakuTumpang = keIso(j.berlakuDari) <= (d.berlakuSampai ?? '9999-12-31') && d.berlakuDari <= (j.berlakuSampai ? keIso(j.berlakuSampai) : '9999-12-31')
    if (berlakuTumpang && tumpangTindih(a, { mulai: j.mulaiMenit, selesai: j.mulaiMenit + j.durasiMenit }))
      throw new AppError(409, `Bentrok dengan jadwal rutin "${j.nama}" (${menitKeJam(j.mulaiMenit)}-${menitKeJam(j.mulaiMenit + j.durasiMenit)}) di ruangan yang sama.`)
  }
}

const dataRutin = (d: z.infer<typeof rutinSchema>) => ({
  nama: d.nama, jenis: d.jenis, hari: d.hari, mulaiMenit: jamKeMenit(d.jamMulai), durasiMenit: d.durasiMenit, ruanganId: d.ruanganId, unitId: d.unitId ?? null,
  berlakuDari: keDate(d.berlakuDari), berlakuSampai: d.berlakuSampai ? keDate(d.berlakuSampai) : null, aktif: d.aktif, urutan: d.urutan,
  ...(d.siaran !== undefined ? { siaran: d.siaran } : {}),
})

jadwalRouter.post('/rutin', kelola, async (req, res) => {
  const d = rutinSchema.parse(req.body)
  await pastikanRuanganUnit(d.ruanganId, d.unitId, true)
  await pastikanTemplatTidakBentrok(d)
  const j = await prisma.jadwalRutin.create({ data: { ...dataRutin(d), kode: kodeBaru(), dibuatOleh: pelaku(req).id }, include: rutinInclude })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_JADWAL_RUTIN', entitas: 'jadwal_rutin', entitasId: j.id, ringkasan: j.nama, ipAddress: ip(req) })
  created(res, keJsonRutin(j as RutinDb))
})

jadwalRouter.put('/rutin/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const d = rutinSchema.parse(req.body)
  await pastikanRuanganUnit(d.ruanganId, d.unitId, d.aktif)
  await pastikanTemplatTidakBentrok(d, id)
  // Mengubah templat TIDAK mengubah kebaktian yang sudah dibuat; hanya yang dibuat sesudahnya.
  const j = await prisma.jadwalRutin.update({ where: { id }, data: { ...dataRutin(d), diubahOleh: pelaku(req).id }, include: rutinInclude })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_JADWAL_RUTIN', entitas: 'jadwal_rutin', entitasId: id, ringkasan: j.nama, ipAddress: ip(req) })
  ok(res, keJsonRutin(j as RutinDb))
})

// ── Membuat kebaktian per tanggal dari templat ───────────────

jadwalRouter.post('/buat', kelola, async (req, res) => {
  const { dari, sampai } = z.object({ dari: tgl, sampai: tgl }).parse(req.body)
  const n = selisihHari(dari, sampai)
  if (n < 0) throw new AppError(400, 'Tanggal "sampai" tidak boleh sebelum "dari".')
  if (n > MAKS_RENTANG_HARI) throw new AppError(400, `Rentang maksimum ${MAKS_RENTANG_HARI} hari.`)

  const hasil = await prisma.$transaction(async (tx) => {
    const templatDb = await tx.jadwalRutin.findMany({ where: { aktif: true }, include: { ruangan: true } })
    await kunciRuangan(tx, templatDb.map((j) => j.ruanganId))
    const templat: TemplatJadwal[] = templatDb.map((j) => ({
      id: j.id, nama: j.nama, hari: j.hari, mulaiMenit: j.mulaiMenit, durasiMenit: j.durasiMenit, ruanganId: j.ruanganId, unitId: j.unitId,
      berlakuDari: keIso(j.berlakuDari), berlakuSampai: j.berlakuSampai ? keIso(j.berlakuSampai) : null, aktif: j.aktif, ruanganAktif: j.ruangan.aktif,
    }))
    const tercatat = await tx.pelaksanaan.findMany({ where: { tanggal: { gte: keDate(dari), lte: keDate(sampai) } }, select: { jadwalRutinId: true, tanggal: true, ruanganId: true, mulaiMenit: true, selesaiMenit: true, nama: true, status: true } })
    const rencana = rencanakanPelaksanaan({
      templat, dari, sampai,
      sudahAda: new Set(tercatat.filter((x) => x.jadwalRutinId !== null).map((x) => `${x.jadwalRutinId}|${keIso(x.tanggal)}`)),
      terpakai: tercatat.filter((x) => x.ruanganId !== null && x.status !== 'DIBATALKAN').map((x) => ({ ruanganId: x.ruanganId!, tanggal: keIso(x.tanggal), mulai: x.mulaiMenit, selesai: x.selesaiMenit, nama: x.nama })),
    })
    if (rencana.baru.length > 0) {
      await tx.pelaksanaan.createMany({
        data: rencana.baru.map((b) => ({ jadwalRutinId: b.jadwalRutinId, tanggal: keDate(b.tanggal), mulaiMenit: b.mulaiMenit, selesaiMenit: b.selesaiMenit, nama: b.nama, ruanganId: b.ruanganId, unitId: b.unitId, visibilitas: 'PUBLIK' as const, dibuatOleh: pelaku(req).id })),
      })
    }
    return rencana
  })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_JADWAL', entitas: 'pelaksanaan', ringkasan: `${dari} s.d. ${sampai}: ${hasil.baru.length} dibuat, ${hasil.sudahAda} sudah ada, ${hasil.dilewati.length} dilewati`, ipAddress: ip(req) })
  ok(res, { dibuat: hasil.baru.length, sudahAda: hasil.sudahAda, dilewati: hasil.dilewati })
})

// ── Pelaksanaan (kebaktian dan kegiatan berjam) ──────────────

jadwalRouter.get('/', async (req, res) => {
  const { dari, sampai } = z.object({ dari: tgl, sampai: tgl }).parse(req.query)
  const n = selisihHari(dari, sampai)
  if (n < 0) throw new AppError(400, 'Tanggal "sampai" tidak boleh sebelum "dari".')
  if (n > MAKS_RENTANG_HARI) throw new AppError(400, `Rentang maksimum ${MAKS_RENTANG_HARI} hari.`)
  const daftar = await prisma.pelaksanaan.findMany({
    where: { tanggal: { gte: keDate(dari), lte: keDate(sampai) } },
    include: pelaksanaanInclude,
    orderBy: [{ tanggal: 'asc' }, { mulaiMenit: 'asc' }, { id: 'asc' }],
  })
  ok(res, (daftar as PelaksanaanDb[]).map(keJsonPelaksanaan), { bolehKelola: boleh(pelaku(req).peran) })
})

const pelaksanaanSchema = z
  .object({
    nama: z.string().trim().min(2, 'Nama minimal 2 huruf').max(200),
    tanggal: tgl,
    jamMulai: jam,
    jamSelesai: jam,
    ruanganId: z.number().int().positive().nullish(),
    tempatLain: z.preprocess(kosongJadiNull, z.string().trim().max(200).nullish()),
    unitId: z.number().int().positive().nullish(),
    status: z.enum(['TERKONFIRMASI', 'TENTATIF', 'DIBATALKAN']).default('TERKONFIRMASI'),
    keterangan: z.preprocess(kosongJadiNull, z.string().trim().max(3000).nullish()),
    // Tanpa default agar PUT tidak mengembalikan kegiatan Internal ke Publik; saat membuat, default basis data (Publik) berlaku.
    visibilitas: z.enum(['PUBLIK', 'MASUK', 'INTERNAL']).optional(),
    // Pengkhotbah/pelayan firman. Tanpa default: tidak dikirim = tidak diubah; string kosong = dihapus.
    pelayan: z.preprocess(kosongJadiNull, z.string().trim().max(200).nullish()),
  })
  .refine((d) => jamKeMenit(d.jamSelesai) > jamKeMenit(d.jamMulai), { message: 'Jam selesai harus sesudah jam mulai', path: ['jamSelesai'] })
  .refine((d) => !!d.ruanganId || !!d.tempatLain, { message: 'Pilih ruangan atau isi tempat di luar gereja', path: ['ruanganId'] })

type MasukanPelaksanaan = z.infer<typeof pelaksanaanSchema>
const dataPelaksanaan = (d: MasukanPelaksanaan) => ({
  nama: d.nama, tanggal: keDate(d.tanggal), mulaiMenit: jamKeMenit(d.jamMulai), selesaiMenit: jamKeMenit(d.jamSelesai),
  ruanganId: d.ruanganId ?? null, tempatLain: d.ruanganId ? null : (d.tempatLain ?? null), unitId: d.unitId ?? null, status: d.status, keterangan: d.keterangan ?? null,
  ...(d.visibilitas ? { visibilitas: d.visibilitas } : {}),
  ...(d.pelayan !== undefined ? { pelayan: d.pelayan } : {}),
})

/** Menolak (409) bila ada kegiatan lain yang tidak dibatalkan di ruangan dan tanggal yang sama dengan jam beririsan. */
async function periksaBentrok(tx: typeof prisma, d: MasukanPelaksanaan, selfId?: number): Promise<void> {
  if (!d.ruanganId || d.status === 'DIBATALKAN') return
  const mulai = jamKeMenit(d.jamMulai)
  const selesai = jamKeMenit(d.jamSelesai)
  const lawan = await tx.pelaksanaan.findFirst({
    where: { ruanganId: d.ruanganId, tanggal: keDate(d.tanggal), status: { not: 'DIBATALKAN' }, mulaiMenit: { lt: selesai }, selesaiMenit: { gt: mulai }, ...(selfId ? { NOT: { id: selfId } } : {}) },
    include: { ruangan: true },
  })
  if (lawan) throw new AppError(409, `Bentrok: ${lawan.ruangan?.nama ?? 'ruangan ini'} sudah dipakai "${lawan.nama}" pada ${menitKeJam(lawan.mulaiMenit)}-${menitKeJam(lawan.selesaiMenit)}.`)
}

/** Mengisi pelayan firman banyak kebaktian sekaligus (satu pekan). Hanya mengubah kolom pelayan; kegiatan lain tidak disentuh. */
jadwalRouter.put('/pelayan', kelola, async (req, res) => {
  const d = z
    .object({ isi: z.array(z.object({ id: z.number().int().positive(), pelayan: z.preprocess(kosongJadiNull, z.string().trim().max(200).nullish()) })).min(1).max(40) })
    .parse(req.body)
  const ids = [...new Set(d.isi.map((x) => x.id))]
  if (ids.length !== d.isi.length) throw new AppError(400, 'Kegiatan yang sama dikirim lebih dari sekali.')
  const ada = await prisma.pelaksanaan.findMany({ where: { id: { in: ids } }, select: { id: true } })
  if (ada.length !== ids.length) throw new AppError(404, 'Ada kegiatan yang tidak ditemukan. Muat ulang halaman lalu coba lagi.')
  await prisma.$transaction(async (tx) => {
    for (const x of d.isi) await tx.pelaksanaan.update({ where: { id: x.id }, data: { pelayan: x.pelayan ?? null, diubahOleh: pelaku(req).id } })
  })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_PELAYAN', entitas: 'pelaksanaan', ringkasan: `${d.isi.length} kegiatan`, ipAddress: ip(req) })
  ok(res, { diubah: d.isi.length })
})

jadwalRouter.post('/', kelola, async (req, res) => {
  const d = pelaksanaanSchema.parse(req.body)
  await pastikanRuanganUnit(d.ruanganId, d.unitId, true)
  const p = await prisma.$transaction(async (tx) => {
    if (d.ruanganId) await kunciRuangan(tx, [d.ruanganId])
    await periksaBentrok(tx as typeof prisma, d)
    return tx.pelaksanaan.create({ data: { ...dataPelaksanaan(d), visibilitas: d.visibilitas ?? 'INTERNAL', diubahManual: true, dibuatOleh: pelaku(req).id }, include: pelaksanaanInclude })
  })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_PELAKSANAAN', entitas: 'pelaksanaan', entitasId: p.id, ringkasan: `${p.nama} ${d.tanggal} ${d.jamMulai}`, ipAddress: ip(req) })
  created(res, keJsonPelaksanaan(p as PelaksanaanDb))
})

jadwalRouter.put('/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const d = pelaksanaanSchema.parse(req.body)
  await pastikanRuanganUnit(d.ruanganId, d.unitId, d.status !== 'DIBATALKAN')
  const p = await prisma.$transaction(async (tx) => {
    if (d.ruanganId) await kunciRuangan(tx, [d.ruanganId])
    await periksaBentrok(tx as typeof prisma, d, id)
    return tx.pelaksanaan.update({ where: { id }, data: { ...dataPelaksanaan(d), diubahManual: true, diubahOleh: pelaku(req).id }, include: pelaksanaanInclude })
  })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_PELAKSANAAN', entitas: 'pelaksanaan', entitasId: id, ringkasan: `${p.nama} ${d.tanggal} ${d.jamMulai} ${d.status}`, ipAddress: ip(req) })
  ok(res, keJsonPelaksanaan(p as PelaksanaanDb))
})

/** Hanya kegiatan ketikan manual yang dapat dihapus; kebaktian dari jadwal rutin cukup dibatalkan (riwayat dan catatan kelak tetap ada). */
jadwalRouter.delete('/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const p = await prisma.pelaksanaan.findUnique({ where: { id } })
  if (!p) throw new AppError(404, 'Kegiatan tidak ditemukan')
  if (p.jadwalRutinId !== null) throw new AppError(409, 'Kebaktian dari jadwal rutin tidak dihapus; ubah statusnya menjadi Dibatalkan.')
  await prisma.pelaksanaan.delete({ where: { id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'HAPUS_PELAKSANAAN', entitas: 'pelaksanaan', entitasId: id, ringkasan: p.nama, ipAddress: ip(req) })
  ok(res, { dihapus: true })
})
