import { Router } from 'express'
import { z } from 'zod'
import { authorize, pelaku } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { prisma } from '../utils/prisma.js'
import { catatAudit } from '../services/audit.service.js'
import { created, ok } from '../utils/response.js'
import { bulanDalamRentang, keDate, keIso, selisihHari, tanggalValid } from '../domain/kalender.js'

/**
 * Kalender kegiatan, lapisan penanda (tahun gerejawi, PGI, Sinode, agenda bertanggal tanpa jam).
 * Dibaca semua pengguna masuk; ditulis admin, sekretariat, dan kepala kantor.
 */
export const kalenderRouter = Router()

export const PERAN_KELOLA_KALENDER = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR'] as const
const kelola = authorize(...PERAN_KELOLA_KALENDER)
const boleh = (peran: string): boolean => (PERAN_KELOLA_KALENDER as readonly string[]).includes(peran)

const ip = (req: { ip?: string | undefined }): string | null => req.ip ?? null
const idParam = (v: unknown): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'ID tidak valid')
  return n
}
const kosongJadiNull = (v: unknown): unknown => (typeof v === 'string' && v.trim() === '' ? null : v)
const tgl = z.string().refine(tanggalValid, 'Tanggal harus berformat YYYY-MM-DD dan ada di kalender')
const MAKS_RENTANG_HARI = 400
const kodeManual = (awalan: string): string => `${awalan}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase()

const penandaInclude = { kategori: true, subkategori: true, warna: true } as const
type PenandaDb = {
  id: number; kode: string; tanggalMulai: Date; tanggalSelesai: Date; nama: string; keterangan: string | null
  statusTanggal: string; sumber: string; visibilitas: string
  kategori: { id: number; kode: string; label: string }
  subkategori: { id: number; kode: string; label: string }
  warna: { id: number; kode: string; label: string; hex: string } | null
}
const ringkasRef = (r: { id: number; kode: string; label: string }) => ({ id: r.id, kode: r.kode, label: r.label })
const keJson = (p: PenandaDb) => ({
  id: p.id, kode: p.kode, mulai: keIso(p.tanggalMulai), selesai: keIso(p.tanggalSelesai), nama: p.nama, keterangan: p.keterangan,
  statusTanggal: p.statusTanggal, sumber: p.sumber, visibilitas: p.visibilitas,
  kategori: ringkasRef(p.kategori), subkategori: ringkasRef(p.subkategori),
  warna: p.warna ? { ...ringkasRef(p.warna), hex: p.warna.hex } : null,
})

// ── Baca ─────────────────────────────────────────────────────

kalenderRouter.get('/referensi', async (req, res) => {
  const aktif = boleh(pelaku(req).peran) ? {} : { aktif: true }
  const urut = [{ urutan: 'asc' as const }, { label: 'asc' as const }]
  const [kategori, subkategori, warna] = await Promise.all([
    prisma.kategoriKalender.findMany({ where: aktif, orderBy: urut }),
    prisma.subkategoriKalender.findMany({ where: aktif, orderBy: urut }),
    prisma.warnaLiturgi.findMany({ where: aktif, orderBy: urut }),
  ])
  ok(res, { kategori, subkategori, warna })
})

kalenderRouter.get('/', async (req, res) => {
  const { dari, sampai } = z.object({ dari: tgl, sampai: tgl }).parse(req.query)
  const rentang = selisihHari(dari, sampai)
  if (rentang < 0) throw new AppError(400, 'Tanggal "sampai" tidak boleh sebelum "dari".')
  if (rentang > MAKS_RENTANG_HARI) throw new AppError(400, `Rentang maksimum ${MAKS_RENTANG_HARI} hari.`)
  const [penanda, tema] = await Promise.all([
    prisma.penandaKalender.findMany({
      where: { tanggalMulai: { lte: keDate(sampai) }, tanggalSelesai: { gte: keDate(dari) } },
      include: penandaInclude,
      orderBy: [{ tanggalMulai: 'asc' }, { id: 'asc' }],
    }),
    prisma.temaBulan.findMany({ where: { OR: bulanDalamRentang(dari, sampai) }, include: { kategori: true }, orderBy: [{ tahun: 'asc' }, { bulan: 'asc' }, { id: 'asc' }] }),
  ])
  ok(
    res,
    {
      penanda: (penanda as PenandaDb[]).map(keJson),
      tema: tema.map((t) => ({ id: t.id, kode: t.kode, tahun: t.tahun, bulan: t.bulan, nama: t.nama, tanggalBelumPasti: t.tanggalBelumPasti, kategori: ringkasRef(t.kategori) })),
    },
    { bolehKelola: boleh(pelaku(req).peran) },
  )
})

// ── Penanda ──────────────────────────────────────────────────

const penandaSchema = z
  .object({
    nama: z.string().trim().min(2, 'Nama minimal 2 huruf').max(200),
    mulai: tgl,
    selesai: z.preprocess(kosongJadiNull, tgl.nullish()),
    keterangan: z.preprocess(kosongJadiNull, z.string().trim().max(3000).nullish()),
    kategoriId: z.number().int().positive(),
    subkategoriId: z.number().int().positive(),
    warnaId: z.number().int().positive().nullish(),
    statusTanggal: z.enum(['TERKONFIRMASI', 'TENTATIF']).default('TERKONFIRMASI'),
    // Tanpa default: mengubah penanda tanpa mengirim kolom ini tidak boleh mengembalikannya ke Publik. Saat membuat, default basis data (Publik) berlaku.
    visibilitas: z.enum(['PUBLIK', 'MASUK', 'INTERNAL']).optional(),
  })
  .refine((d) => !d.selesai || d.selesai >= d.mulai, { message: 'Tanggal selesai tidak boleh sebelum tanggal mulai', path: ['selesai'] })

async function pastikanRujukan(d: z.infer<typeof penandaSchema>): Promise<void> {
  const [k, s, w] = await Promise.all([
    prisma.kategoriKalender.findUnique({ where: { id: d.kategoriId } }),
    prisma.subkategoriKalender.findUnique({ where: { id: d.subkategoriId } }),
    d.warnaId ? prisma.warnaLiturgi.findUnique({ where: { id: d.warnaId } }) : Promise.resolve(true),
  ])
  if (!k) throw new AppError(400, 'Kategori tidak ditemukan.')
  if (!s) throw new AppError(400, 'Subkategori tidak ditemukan.')
  if (!w) throw new AppError(400, 'Warna liturgi tidak ditemukan.')
}

const dataPenanda = (d: z.infer<typeof penandaSchema>) => ({
  nama: d.nama,
  tanggalMulai: keDate(d.mulai),
  tanggalSelesai: keDate(d.selesai ?? d.mulai),
  keterangan: d.keterangan ?? null,
  kategoriId: d.kategoriId,
  subkategoriId: d.subkategoriId,
  warnaId: d.warnaId ?? null,
  statusTanggal: d.statusTanggal,
  ...(d.visibilitas ? { visibilitas: d.visibilitas } : {}),
})

kalenderRouter.post('/penanda', kelola, async (req, res) => {
  const d = penandaSchema.parse(req.body)
  await pastikanRujukan(d)
  const p = await prisma.penandaKalender.create({ data: { ...dataPenanda(d), visibilitas: d.visibilitas ?? 'INTERNAL', kode: kodeManual('MAN'), sumber: 'MANUAL', dibuatOleh: pelaku(req).id }, include: penandaInclude })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_PENANDA', entitas: 'penanda_kalender', entitasId: p.id, ringkasan: `${p.nama} ${d.mulai}`, ipAddress: ip(req) })
  created(res, keJson(p as PenandaDb))
})

kalenderRouter.put('/penanda/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const d = penandaSchema.parse(req.body)
  await pastikanRujukan(d)
  const p = await prisma.penandaKalender.update({ where: { id }, data: { ...dataPenanda(d), diubahOleh: pelaku(req).id }, include: penandaInclude })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_PENANDA', entitas: 'penanda_kalender', entitasId: id, ringkasan: `${p.nama} ${d.mulai}`, ipAddress: ip(req) })
  ok(res, keJson(p as PenandaDb))
})

kalenderRouter.delete('/penanda/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const p = await prisma.penandaKalender.delete({ where: { id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'HAPUS_PENANDA', entitas: 'penanda_kalender', entitasId: id, ringkasan: p.nama, ipAddress: ip(req) })
  ok(res, { dihapus: true })
})

// ── Tema bulan ───────────────────────────────────────────────

const temaSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf').max(200),
  tahun: z.number().int().min(2000).max(2100),
  bulan: z.number().int().min(1).max(12),
  kategoriId: z.number().int().positive(),
  tanggalBelumPasti: z.boolean().default(false),
})

async function pastikanKategori(id: number): Promise<void> {
  if (!(await prisma.kategoriKalender.findUnique({ where: { id } }))) throw new AppError(400, 'Kategori tidak ditemukan.')
}

kalenderRouter.post('/tema', kelola, async (req, res) => {
  const d = temaSchema.parse(req.body)
  await pastikanKategori(d.kategoriId)
  const t = await prisma.temaBulan.create({ data: { ...d, kode: kodeManual('BLN'), dibuatOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_TEMA_BULAN', entitas: 'tema_bulan', entitasId: t.id, ringkasan: `${t.nama} ${d.tahun}-${d.bulan}`, ipAddress: ip(req) })
  created(res, t)
})

kalenderRouter.put('/tema/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const d = temaSchema.parse(req.body)
  await pastikanKategori(d.kategoriId)
  const t = await prisma.temaBulan.update({ where: { id }, data: { ...d, diubahOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_TEMA_BULAN', entitas: 'tema_bulan', entitasId: id, ringkasan: `${t.nama} ${d.tahun}-${d.bulan}`, ipAddress: ip(req) })
  ok(res, t)
})

kalenderRouter.delete('/tema/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const t = await prisma.temaBulan.delete({ where: { id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'HAPUS_TEMA_BULAN', entitas: 'tema_bulan', entitasId: id, ringkasan: t.nama, ipAddress: ip(req) })
  ok(res, { dihapus: true })
})
