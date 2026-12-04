import { Router } from 'express'
import { z } from 'zod'
import { authorize, pelaku } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { prisma } from '../utils/prisma.js'
import { catatAudit } from '../services/audit.service.js'
import { created, ok } from '../utils/response.js'

/** Master ruangan gereja. Dibaca semua pengguna masuk (yang bukan pengelola hanya melihat ruangan aktif); ditulis admin, sekretariat, dan kepala kantor. */
export const ruanganRouter = Router()

export const PERAN_KELOLA_RUANGAN = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR'] as const
const kelola = authorize(...PERAN_KELOLA_RUANGAN)

const idParam = (v: unknown): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'ID tidak valid')
  return n
}
const kosongJadiNull = (v: unknown): unknown => (typeof v === 'string' && v.trim() === '' ? null : v)
const teksOpsional = (maks: number) => z.preprocess(kosongJadiNull, z.string().trim().max(maks).nullish())

export const ruanganSchema = z.object({
  kode: z.preprocess(kosongJadiNull, z.string().trim().max(20).nullish()),
  nama: z.string().trim().min(2, 'Nama ruangan minimal 2 huruf').max(100),
  lokasi: teksOpsional(100),
  deskripsi: teksOpsional(3000),
  luasM2: z.preprocess(kosongJadiNull, z.number().positive('Luas harus lebih dari 0').max(100000).nullish()),
  kapasitas: z.preprocess(kosongJadiNull, z.number().int().positive('Kapasitas harus lebih dari 0').max(100000).nullish()),
  fasilitas: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  konfigurasi: z
    .array(
      z.object({
        nama: z.string().trim().min(1, 'Nama konfigurasi wajib diisi').max(60),
        kapasitas: z.preprocess(kosongJadiNull, z.number().int().positive().max(100000).nullish()),
        keterangan: teksOpsional(300),
      }),
    )
    .max(20)
    .default([]),
  catatan: teksOpsional(3000),
  urutan: z.number().int().min(0).max(999).default(0),
  aktif: z.boolean().default(true),
})

type Masukan = z.infer<typeof ruanganSchema>

function keData(d: Masukan) {
  return {
    kode: d.kode ?? null,
    nama: d.nama,
    lokasi: d.lokasi ?? null,
    deskripsi: d.deskripsi ?? null,
    luasM2: d.luasM2 ?? null,
    kapasitas: d.kapasitas ?? null,
    fasilitas: [...new Set(d.fasilitas)],
    konfigurasi: d.konfigurasi.map((k) => ({ nama: k.nama, kapasitas: k.kapasitas ?? null, keterangan: k.keterangan ?? null })),
    catatan: d.catatan ?? null,
    urutan: d.urutan,
    aktif: d.aktif,
  }
}

const ip = (req: { ip?: string | undefined }): string | null => req.ip ?? null

/** Nama atau kode yang sudah dipakai ruangan lain menjadi pesan yang jelas, bukan galat 500. */
async function pastikanUnik(d: Masukan, selfId?: number): Promise<void> {
  const lain = { ...(selfId ? { NOT: { id: selfId } } : {}) }
  const sama = await prisma.ruangan.findFirst({ where: { ...lain, OR: [{ nama: d.nama }, ...(d.kode ? [{ kode: d.kode }] : [])] }, select: { nama: true, kode: true } })
  if (sama) throw new AppError(409, sama.nama === d.nama ? `Ruangan bernama "${d.nama}" sudah ada.` : `Kode "${d.kode}" sudah dipakai ruangan lain.`)
}

ruanganRouter.get('/', async (req, res) => {
  const bolehKelola = (PERAN_KELOLA_RUANGAN as readonly string[]).includes(pelaku(req).peran)
  const daftar = await prisma.ruangan.findMany({ where: bolehKelola ? {} : { aktif: true }, orderBy: [{ urutan: 'asc' }, { nama: 'asc' }] })
  ok(res, daftar, { bolehKelola })
})

ruanganRouter.post('/', kelola, async (req, res) => {
  const d = ruanganSchema.parse(req.body)
  await pastikanUnik(d)
  const r = await prisma.ruangan.create({ data: { ...keData(d), dibuatOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'BUAT_RUANGAN', entitas: 'ruangan', entitasId: r.id, ringkasan: r.nama, ipAddress: ip(req) })
  created(res, r)
})

ruanganRouter.put('/:id', kelola, async (req, res) => {
  const id = idParam(req.params['id'])
  const d = ruanganSchema.parse(req.body)
  await pastikanUnik(d, id)
  const r = await prisma.ruangan.update({ where: { id }, data: { ...keData(d), diubahOleh: pelaku(req).id } })
  await catatAudit({ penggunaId: pelaku(req).id, aksi: 'UBAH_RUANGAN', entitas: 'ruangan', entitasId: id, ringkasan: r.nama, ipAddress: ip(req) })
  ok(res, r)
})

// Tidak ada DELETE: ruangan yang tak dipakai lagi dinonaktifkan (kelak dirujuk jadwal kegiatan).
