import type { PrismaClient } from '../src/generated/prisma/client.js'
import { HALAMAN_INFO_AWAL } from './data/halamanInfo.js'

/**
 * Mengisi draf halaman info HANYA bila tabel masih kosong (instalasi baru atau pertama kali fitur ini ada), sehingga halaman yang
 * kemudian dihapus admin tidak muncul kembali saat seed dijalankan ulang. Semua draf berstatus disembunyikan.
 */
export async function isiHalamanInfo(prisma: PrismaClient): Promise<number> {
  if ((await prisma.halamanInfo.count()) > 0) return 0
  await prisma.halamanInfo.createMany({ data: HALAMAN_INFO_AWAL.map((h) => ({ slug: h.slug, judul: h.judul, isi: h.isi, urutan: h.urutan, terbit: false })) })
  return HALAMAN_INFO_AWAL.length
}
