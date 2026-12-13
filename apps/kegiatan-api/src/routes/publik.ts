import { Router } from 'express'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { AppError } from '../middleware/errorHandler.js'
import { prisma } from '../utils/prisma.js'
import { ok } from '../utils/response.js'
import { bulanDalamRentang, keDate, keIso, selisihHari, tanggalValid } from '../domain/kalender.js'
import { menitKeJam } from '../domain/jadwal.js'
import { buatIcs, pilihTanggalIbadahBerikut, sekarangWib, type AcaraIcs } from '../domain/publik.js'
import { SLUG_POLA } from '../domain/info.js'
import { ambilPortal } from '../services/portal.service.js'

/**
 * Endpoint PUBLIK baca-saja untuk portal jemaat (my.gkjjakarta.org). Tanpa token.
 * Aturan: hanya `visibilitas = PUBLIK`; setiap bentuk keluaran ditulis eksplisit (daftar putih), tidak pernah menyebar objek basis data.
 * Tidak pernah keluar: keterangan bebas, pembuat/pengubah, jadwal rutin, kode internal, dan seluruh data RKA. Dikunci oleh tests/routes/publik.route.test.ts.
 */
export const publikRouter = Router()

publikRouter.use(cors({ origin: '*', methods: ['GET'] }))
publikRouter.use(rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false }))
publikRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
  next()
})

const tgl = z.string().refine(tanggalValid, 'Tanggal harus berformat YYYY-MM-DD dan ada di kalender')
const MAKS_RENTANG_HARI = 400
const rentangSchema = z.object({ dari: tgl, sampai: tgl })
function periksaRentang(dari: string, sampai: string): void {
  const n = selisihHari(dari, sampai)
  if (n < 0) throw new AppError(400, 'Tanggal "sampai" tidak boleh sebelum "dari".')
  if (n > MAKS_RENTANG_HARI) throw new AppError(400, `Rentang maksimum ${MAKS_RENTANG_HARI} hari.`)
}

const PUBLIK = 'PUBLIK' as const
const sertaJadwal = { ruangan: { select: { nama: true } }, unit: { select: { nama: true, singkatan: true } }, jadwalRutin: { select: { jenis: true, siaran: true } } } as const
const sertaPenanda = { kategori: { select: { kode: true, label: true } }, warna: { select: { kode: true, label: true, hex: true } } } as const

interface JadwalDb {
  id: number; tanggal: Date; mulaiMenit: number; selesaiMenit: number; nama: string; tempatLain: string | null; status: string; pelayan: string | null
  ruangan: { nama: string } | null; unit: { nama: string; singkatan: string | null } | null; jadwalRutin: { jenis: string; siaran: boolean } | null
}
interface PenandaDb {
  id: number; tanggalMulai: Date; tanggalSelesai: Date; nama: string; statusTanggal: string
  kategori: { kode: string; label: string }; warna: { kode: string; label: string; hex: string } | null
}

/** Daftar putih bidang kegiatan berjam. */
const jsonJadwal = (p: JadwalDb) => ({
  id: p.id,
  tanggal: keIso(p.tanggal),
  jamMulai: menitKeJam(p.mulaiMenit),
  jamSelesai: menitKeJam(p.selesaiMenit),
  nama: p.nama,
  tempat: p.ruangan?.nama ?? p.tempatLain ?? null,
  unit: p.unit ? { nama: p.unit.nama, singkatan: p.unit.singkatan } : null,
  jenis: p.jadwalRutin?.jenis ?? 'KEGIATAN',
  pelayan: p.pelayan,
  siaran: p.jadwalRutin?.siaran ?? false,
  status: p.status === 'DIBATALKAN' ? 'DIBATALKAN' : p.status === 'TENTATIF' ? 'TENTATIF' : 'TERKONFIRMASI',
})

/** Daftar putih bidang penanda kalender. */
const jsonPenanda = (p: PenandaDb) => ({
  id: p.id,
  mulai: keIso(p.tanggalMulai),
  selesai: keIso(p.tanggalSelesai),
  nama: p.nama,
  tentatif: p.statusTanggal === 'TENTATIF',
  kategori: { kode: p.kategori.kode, label: p.kategori.label },
  warna: p.warna ? { kode: p.warna.kode, label: p.warna.label, hex: p.warna.hex } : null,
})

const urutJadwal = [{ tanggal: 'asc' as const }, { mulaiMenit: 'asc' as const }, { id: 'asc' as const }]

async function jadwalPublik(dari: string, sampai: string): Promise<JadwalDb[]> {
  return (await prisma.pelaksanaan.findMany({
    where: { visibilitas: PUBLIK, tanggal: { gte: keDate(dari), lte: keDate(sampai) } },
    include: sertaJadwal,
    orderBy: urutJadwal,
  })) as JadwalDb[]
}

async function penandaPublik(dari: string, sampai: string): Promise<PenandaDb[]> {
  return (await prisma.penandaKalender.findMany({
    where: { visibilitas: PUBLIK, tanggalMulai: { lte: keDate(sampai) }, tanggalSelesai: { gte: keDate(dari) } },
    include: sertaPenanda,
    orderBy: [{ tanggalMulai: 'asc' }, { id: 'asc' }],
  })) as PenandaDb[]
}

const tambahHari = (iso: string, n: number): string => keIso(new Date(keDate(iso).getTime() + n * 86_400_000))

// ── Jadwal ───────────────────────────────────────────────────

publikRouter.get('/jadwal', async (req, res) => {
  const { dari, sampai } = rentangSchema.parse(req.query)
  periksaRentang(dari, sampai)
  ok(res, (await jadwalPublik(dari, sampai)).map(jsonJadwal))
})

// ── Kalender ─────────────────────────────────────────────────

publikRouter.get('/kalender', async (req, res) => {
  const { dari, sampai } = rentangSchema.parse(req.query)
  periksaRentang(dari, sampai)
  const [penanda, tema] = await Promise.all([
    penandaPublik(dari, sampai),
    prisma.temaBulan.findMany({ where: { OR: bulanDalamRentang(dari, sampai) }, select: { tahun: true, bulan: true, nama: true, tanggalBelumPasti: true }, orderBy: [{ tahun: 'asc' }, { bulan: 'asc' }, { id: 'asc' }] }),
  ])
  ok(res, {
    penanda: penanda.map(jsonPenanda),
    tema: tema.map((t) => ({ tahun: t.tahun, bulan: t.bulan, nama: t.nama, tanggalBelumPasti: t.tanggalBelumPasti })),
  })
})

// ── Beranda ──────────────────────────────────────────────────

// Cukup jauh agar beranda tidak kosong pada jeda tahun (jadwal tahun baru baru ada setelah "Buat jadwal"), tetapi tetap kecil (±9 pekan).
const BATAS_HARI_IBADAH = 63
const BATAS_KEGIATAN = 6
const BATAS_PENANDA = 6

publikRouter.get('/beranda', async (_req, res) => {
  const sekarang = sekarangWib()
  const hariIni = sekarang.tanggal
  const ujungIbadah = tambahHari(hariIni, BATAS_HARI_IBADAH)
  const dekat = await jadwalPublik(hariIni, ujungIbadah)

  const tanggalIbadah = pilihTanggalIbadahBerikut(
    dekat.map((p) => ({ tanggal: keIso(p.tanggal), selesaiMenit: p.selesaiMenit, status: p.status, jenis: p.jadwalRutin?.jenis ?? null })),
    hariIni,
    sekarang.menit,
  )
  const ibadah = tanggalIbadah
    ? dekat.filter((p) => keIso(p.tanggal) === tanggalIbadah && p.jadwalRutin !== null && p.jadwalRutin.jenis !== 'LAINNYA').map(jsonJadwal)
    : []
  const penandaHariIbadah = tanggalIbadah ? (await penandaPublik(tanggalIbadah, tanggalIbadah)).map(jsonPenanda) : []

  // Kegiatan terdekat = kegiatan berjam yang bukan kebaktian rutin; yang sudah lewat hari ini tidak ditampilkan.
  const kegiatan = dekat
    .filter((p) => p.jadwalRutin === null && p.status !== 'DIBATALKAN' && (keIso(p.tanggal) > hariIni || p.selesaiMenit > sekarang.menit))
    .slice(0, BATAS_KEGIATAN)
    .map(jsonJadwal)

  const kalender = (await penandaPublik(hariIni, tambahHari(hariIni, 90))).slice(0, BATAS_PENANDA).map(jsonPenanda)

  ok(res, { hariIni, ibadahBerikut: tanggalIbadah ? { tanggal: tanggalIbadah, ibadah, penanda: penandaHariIbadah } : null, kegiatan, kalender })
})

// ── Langganan kalender (ICS) ─────────────────────────────────

publikRouter.get('/kalender.ics', async (req, res) => {
  const { tanggal: hariIni } = sekarangWib()
  const q = z.object({ dari: tgl.optional(), sampai: tgl.optional() }).parse(req.query)
  const dari = q.dari ?? `${hariIni.slice(0, 4)}-01-01`
  const sampai = q.sampai ?? tambahHari(dari, 365)
  periksaRentang(dari, sampai)
  const [jadwal, penanda] = await Promise.all([jadwalPublik(dari, sampai), penandaPublik(dari, sampai)])
  const acara: AcaraIcs[] = [
    ...penanda.map((p): AcaraIcs => ({
      uid: `penanda-${p.id}@gkjjakarta.org`, judul: p.nama, status: p.statusTanggal === 'TENTATIF' ? 'TENTATIVE' : 'CONFIRMED',
      seharian: { mulai: keIso(p.tanggalMulai), selesai: keIso(p.tanggalSelesai) },
    })),
    ...jadwal.map((p): AcaraIcs => ({
      uid: `pelaksanaan-${p.id}@gkjjakarta.org`, judul: p.nama, lokasi: p.ruangan?.nama ?? p.tempatLain ?? null,
      status: p.status === 'DIBATALKAN' ? 'CANCELLED' : p.status === 'TENTATIF' ? 'TENTATIVE' : 'CONFIRMED',
      berjam: { tanggal: keIso(p.tanggal), mulaiMenit: p.mulaiMenit, selesaiMenit: p.selesaiMenit },
    })),
  ]
  res.set('Content-Type', 'text/calendar; charset=utf-8').set('Content-Disposition', 'inline; filename="gkj-jakarta.ics"').send(buatIcs('GKJ Jakarta', acara))
})

// ── Informasi portal: tautan siaran, alamat, Maps, dan halaman info ──

// Hanya halaman berstatus terbit. Isi (Markdown) hanya keluar lewat /halaman/:slug; daftar ini hanya judul dan alamat halaman.
publikRouter.get('/info', async (_req, res) => {
  const [portal, halaman] = await Promise.all([
    ambilPortal(),
    prisma.halamanInfo.findMany({ where: { terbit: true }, select: { slug: true, judul: true }, orderBy: [{ urutan: 'asc' }, { id: 'asc' }], take: 50 }),
  ])
  ok(res, {
    siaranUrl: portal.siaranUrl,
    alamat: portal.alamat,
    mapsUrl: portal.mapsUrl,
    halaman: halaman.map((h: { slug: string; judul: string }) => ({ slug: h.slug, judul: h.judul })),
  })
})

publikRouter.get('/halaman/:slug', async (req, res) => {
  const slug = String(req.params['slug'])
  if (!SLUG_POLA.test(slug) || slug.length > 60) throw new AppError(404, 'Halaman tidak ditemukan')
  const h = await prisma.halamanInfo.findFirst({ where: { slug, terbit: true }, select: { slug: true, judul: true, isi: true, updatedAt: true } })
  if (!h) throw new AppError(404, 'Halaman tidak ditemukan')
  ok(res, { slug: h.slug, judul: h.judul, isi: h.isi, diubah: keIso(h.updatedAt) })
})
