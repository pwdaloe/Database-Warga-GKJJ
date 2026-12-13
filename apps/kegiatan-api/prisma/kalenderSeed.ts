import type { PrismaClient } from '../src/generated/prisma/client.js'
import { KATEGORI_KALENDER, PENANDA_2027, SUBKATEGORI_KALENDER, TEMA_BULAN_2027, WARNA_LITURGI } from './data/kalender2027.js'

/** Tanggal ISO (YYYY-MM-DD) menjadi Date UTC tengah malam untuk kolom DATE. */
export const keTanggal = (iso: string): Date => new Date(`${iso}T00:00:00Z`)

/**
 * Mengisi master kalender dan penanda/tema 2027. Idempoten: hanya MENAMBAH yang belum ada (kunci `kode`),
 * tidak menimpa perubahan admin. Mengembalikan jumlah baris baru.
 */
export async function isiKalender(prisma: PrismaClient): Promise<{ penanda: number; tema: number }> {
  for (const [i, k] of KATEGORI_KALENDER.entries()) await prisma.kategoriKalender.upsert({ where: { kode: k.kode }, update: {}, create: { ...k, urutan: i } })
  for (const [i, k] of SUBKATEGORI_KALENDER.entries()) await prisma.subkategoriKalender.upsert({ where: { kode: k.kode }, update: {}, create: { ...k, urutan: i } })
  for (const [i, k] of WARNA_LITURGI.entries()) await prisma.warnaLiturgi.upsert({ where: { kode: k.kode }, update: {}, create: { ...k, urutan: i } })

  const peta = async <T extends { id: number; kode: string }>(daftar: Promise<T[]>): Promise<Map<string, number>> => new Map((await daftar).map((x) => [x.kode, x.id]))
  const kategori = await peta(prisma.kategoriKalender.findMany())
  const subkategori = await peta(prisma.subkategoriKalender.findMany())
  const warna = await peta(prisma.warnaLiturgi.findMany())
  const ambil = (m: Map<string, number>, kode: string, jenis: string): number => {
    const id = m.get(kode)
    if (id === undefined) throw new Error(`${jenis} "${kode}" tidak ada di master`)
    return id
  }

  const ada = new Set((await prisma.penandaKalender.findMany({ select: { kode: true } })).map((p) => p.kode))
  const baru = PENANDA_2027.filter((p) => !ada.has(p.kode))
  if (baru.length > 0) {
    await prisma.penandaKalender.createMany({
      data: baru.map((p) => ({
        kode: p.kode,
        tanggalMulai: keTanggal(p.mulai),
        tanggalSelesai: keTanggal(p.selesai),
        nama: p.nama,
        keterangan: p.keterangan,
        kategoriId: ambil(kategori, p.kategori, 'Kategori'),
        subkategoriId: ambil(subkategori, p.subkategori, 'Subkategori'),
        warnaId: p.warna ? ambil(warna, p.warna, 'Warna') : null,
        sumber: p.sumber,
        visibilitas: 'PUBLIK' as const, // penanda gerejawi bawaan memang untuk jemaat
        statusTanggal: p.sumber === 'TURUNAN' ? ('TENTATIF' as const) : ('TERKONFIRMASI' as const),
      })),
    })
  }

  const adaTema = new Set((await prisma.temaBulan.findMany({ select: { kode: true } })).map((t) => t.kode))
  const temaBaru = TEMA_BULAN_2027.filter((t) => !adaTema.has(t.kode))
  if (temaBaru.length > 0) {
    await prisma.temaBulan.createMany({
      data: temaBaru.map((t) => ({ kode: t.kode, tahun: t.tahun, bulan: t.bulan, nama: t.nama, kategoriId: ambil(kategori, t.kategori, 'Kategori'), tanggalBelumPasti: t.tanggalBelumPasti })),
    })
  }
  return { penanda: baru.length, tema: temaBaru.length }
}
