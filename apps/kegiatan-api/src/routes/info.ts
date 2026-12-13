import { Router } from 'express'
import { z } from 'zod'
import { authorize, pelaku } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { prisma } from '../utils/prisma.js'
import { catatAudit } from '../services/audit.service.js'
import { ambilPortal, simpanPortal } from '../services/portal.service.js'
import { created, ok } from '../utils/response.js'
import { SLUG_POLA, slugDariJudul, urlHttpsAman } from '../domain/info.js'

/**
 * Pengelolaan informasi untuk portal jemaat: halaman info tetap (teks Markdown) dan pengaturan portal (tautan siaran, alamat, Maps).
 * Hanya admin, sekretariat, dan kepala kantor. Tidak ada unggah berkas: isi berupa teks (beberapa KB).
 */
export const infoRouter = Router()

export const PERAN_KELOLA_INFO = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR'] as const
infoRouter.use(authorize(...PERAN_KELOLA_INFO))

const ip = (req: { ip?: string | undefined }): string | null => req.ip ?? null
const kosongJadiNull = (v: unknown): unknown => (typeof v === 'string' && v.trim() === '' ? null : v)
const idParam = (v: unknown): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'ID tidak valid')
  return n
}

// ── Pengaturan portal (didaftarkan sebelum /:id) ─────────────

const urlOpsional = (label: string) =>
  z.preprocess(kosongJadiNull, z.string().trim().max(300).nullish()).refine((v) => !v || urlHttpsAman(v), { message: `${label} harus berupa tautan https (mis. https://www.youtube.com/...)` })

const portalSchema = z.object({
  siaranUrl: urlOpsional('Tautan siaran'),
  alamat: z.preprocess(kosongJadiNull, z.string().trim().max(300).nullish()),
  mapsUrl: urlOpsional('Tautan Maps'),
})

infoRouter.get('/pengaturan', async (_req, res) => {
  ok(res, await ambilPortal())
})

infoRouter.put('/pengaturan', async (req, res) => {
  const d = portalSchema.parse(req.body)
  await simpanPortal({ siaranUrl: d.siaranUrl ?? null, alamat: d.alamat ?? null, mapsUrl: d.mapsUrl ?? null })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_PORTAL', entitas: 'pengaturan', ringkasan: 'siaran/alamat/maps', ipAddress: ip(req) })
  ok(res, await ambilPortal())
})

// ── Halaman info ─────────────────────────────────────────────

const halamanSchema = z.object({
  judul: z.string().trim().min(3, 'Judul minimal 3 huruf').max(150),
  slug: z.preprocess(kosongJadiNull, z.string().trim().max(60).regex(SLUG_POLA, 'Alamat halaman: huruf kecil, angka, dan tanda hubung').nullish()),
  isi: z.string().trim().min(10, 'Isi minimal 10 karakter').max(20_000, 'Isi maksimal 20.000 karakter'),
  urutan: z.number().int().min(0).max(999).default(0),
  terbit: z.boolean().default(false),
})

const keJson = (h: { id: number; slug: string; judul: string; isi: string; urutan: number; terbit: boolean; updatedAt: Date }) => ({
  id: h.id, slug: h.slug, judul: h.judul, isi: h.isi, urutan: h.urutan, terbit: h.terbit, diubahPada: h.updatedAt.toISOString(),
})

async function pastikanSlugBebas(slug: string, selfId?: number): Promise<void> {
  const sama = await prisma.halamanInfo.findFirst({ where: { slug, ...(selfId ? { NOT: { id: selfId } } : {}) }, select: { id: true } })
  if (sama) throw new AppError(409, `Alamat halaman "${slug}" sudah dipakai halaman lain. Ubah judul atau isi alamat halaman secara manual.`)
}

function tentukanSlug(d: z.infer<typeof halamanSchema>): string {
  const slug = d.slug ?? slugDariJudul(d.judul)
  if (!slug || !SLUG_POLA.test(slug)) throw new AppError(400, 'Alamat halaman tidak dapat dibuat dari judul ini. Isi alamat halaman secara manual.')
  return slug
}

infoRouter.get('/', async (_req, res) => {
  const daftar = await prisma.halamanInfo.findMany({ orderBy: [{ urutan: 'asc' }, { id: 'asc' }], take: 200 })
  ok(res, daftar.map(keJson))
})

infoRouter.post('/', async (req, res) => {
  const d = halamanSchema.parse(req.body)
  const slug = tentukanSlug(d)
  await pastikanSlugBebas(slug)
  const h = await prisma.halamanInfo.create({ data: { slug, judul: d.judul, isi: d.isi, urutan: d.urutan, terbit: d.terbit, dibuatOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_HALAMAN_INFO', entitas: 'halaman_info', entitasId: h.id, ringkasan: h.judul, ipAddress: ip(req) })
  created(res, keJson(h))
})

infoRouter.put('/:id', async (req, res) => {
  const id = idParam(req.params['id'])
  const d = halamanSchema.parse(req.body)
  const ada = await prisma.halamanInfo.findUnique({ where: { id }, select: { id: true, slug: true } })
  if (!ada) throw new AppError(404, 'Halaman tidak ditemukan')
  // Alamat halaman yang sudah ada dipertahankan kecuali diisi eksplisit (agar tautan yang sudah dibagikan tidak putus saat judul diperbaiki).
  const slug = d.slug ?? ada.slug
  await pastikanSlugBebas(slug, id)
  const h = await prisma.halamanInfo.update({ where: { id }, data: { slug, judul: d.judul, isi: d.isi, urutan: d.urutan, terbit: d.terbit, diubahOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_HALAMAN_INFO', entitas: 'halaman_info', entitasId: id, ringkasan: `${h.judul}${h.terbit ? '' : ' (disembunyikan)'}`, ipAddress: ip(req) })
  ok(res, keJson(h))
})

infoRouter.delete('/:id', async (req, res) => {
  const id = idParam(req.params['id'])
  const ada = await prisma.halamanInfo.findUnique({ where: { id }, select: { id: true, judul: true } })
  if (!ada) throw new AppError(404, 'Halaman tidak ditemukan')
  await prisma.halamanInfo.delete({ where: { id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'HAPUS_HALAMAN_INFO', entitas: 'halaman_info', entitasId: id, ringkasan: ada.judul, ipAddress: ip(req) })
  ok(res, { id })
})
