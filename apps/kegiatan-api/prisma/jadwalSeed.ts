import type { PrismaClient } from '../src/generated/prisma/client.js'
import { BERLAKU_DARI_AWAL, JADWAL_RUTIN_AWAL } from './data/jadwalRutin.js'
import { jamKeMenit } from '../src/domain/jadwal.js'
import { keTanggal } from './kalenderSeed.js'

/** Mengisi templat jadwal rutin awal. Idempoten: hanya menambah (kunci `kode`), tidak menimpa perubahan admin. Tidak membuat kebaktian per tanggal. */
export async function isiJadwalRutin(prisma: PrismaClient): Promise<number> {
  const ruangan = new Map((await prisma.ruangan.findMany({ select: { id: true, nama: true } })).map((r) => [r.nama, r.id]))
  const unit = new Map((await prisma.unit.findMany({ select: { id: true, kode: true } })).map((u) => [u.kode, u.id]))
  const ada = new Set((await prisma.jadwalRutin.findMany({ select: { kode: true } })).map((j) => j.kode))
  let baru = 0
  for (const [i, j] of JADWAL_RUTIN_AWAL.entries()) {
    if (ada.has(j.kode)) continue
    const ruanganId = ruangan.get(j.ruangan)
    if (ruanganId === undefined) throw new Error(`Ruangan "${j.ruangan}" tidak ada di master (untuk jadwal ${j.nama}). Tambahkan lewat menu Ruangan atau db:seed.`)
    let unitId: number | null = null
    if (j.unit) {
      const u = unit.get(j.unit)
      if (u === undefined) throw new Error(`Unit "${j.unit}" tidak ada di master (untuk jadwal ${j.nama}).`)
      unitId = u
    }
    await prisma.jadwalRutin.create({ data: { kode: j.kode, nama: j.nama, jenis: j.jenis, hari: j.hari, mulaiMenit: jamKeMenit(j.jam), durasiMenit: j.durasiMenit, ruanganId, unitId, berlakuDari: keTanggal(BERLAKU_DARI_AWAL), urutan: i, siaran: j.siaran ?? false } })
    baru += 1
  }
  return baru
}
