import { prisma } from '../utils/prisma.js'
import { urlHttpsAman } from '../domain/info.js'

export const KUNCI_PORTAL = { siaran: 'portal_siaran_url', alamat: 'portal_alamat', maps: 'portal_maps_url' } as const

export interface PengaturanPortal {
  siaranUrl: string | null
  alamat: string | null
  mapsUrl: string | null
}

/** Pengaturan tampilan portal jemaat. Tautan yang tidak lolos pemeriksaan https dianggap kosong (pertahanan berlapis). */
export async function ambilPortal(): Promise<PengaturanPortal> {
  const baris = await prisma.pengaturan.findMany({ where: { kunci: { in: Object.values(KUNCI_PORTAL) } } })
  const nilai = new Map(baris.map((b) => [b.kunci, b.nilai.trim()]))
  const url = (k: string): string | null => {
    const v = nilai.get(k)
    return v && urlHttpsAman(v) ? v : null
  }
  return { siaranUrl: url(KUNCI_PORTAL.siaran), alamat: nilai.get(KUNCI_PORTAL.alamat) || null, mapsUrl: url(KUNCI_PORTAL.maps) }
}

export async function simpanPortal(d: PengaturanPortal): Promise<void> {
  const simpan = (kunci: string, nilai: string | null) =>
    prisma.pengaturan.upsert({ where: { kunci }, create: { kunci, nilai: nilai ?? '' }, update: { nilai: nilai ?? '' } })
  await Promise.all([simpan(KUNCI_PORTAL.siaran, d.siaranUrl), simpan(KUNCI_PORTAL.alamat, d.alamat), simpan(KUNCI_PORTAL.maps, d.mapsUrl)])
}
