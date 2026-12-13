import type { Acara, Beranda, DataKalender, HalamanInfo, InfoPortal } from './tipe'

/** Sama dengan aturan di API (apps/kegiatan-api/src/domain/info.ts). */
const SLUG_POLA = /^[a-z0-9]+(-[a-z0-9]+)*$/

/**
 * Pembacaan data publik dari kegiatan-api di sisi server. Gagal (API mati, lambat, atau galat) mengembalikan null,
 * dan halaman menampilkan pemberitahuan ramah, bukan halaman galat: portal tidak boleh ikut mati bila API bermasalah.
 */
const BASE = (process.env['KEGIATAN_API_URL'] ?? 'http://127.0.0.1:4200').replace(/\/$/, '')
const DETIK_CACHE = 60

async function ambil<T>(jalur: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}/api/publik${jalur}`, { next: { revalidate: DETIK_CACHE }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return null
    return ((await res.json()) as { data: T }).data
  } catch {
    return null
  }
}

export const ambilBeranda = (): Promise<Beranda | null> => ambil<Beranda>('/beranda')
export const ambilJadwal = (dari: string, sampai: string): Promise<Acara[] | null> => ambil<Acara[]>(`/jadwal?dari=${dari}&sampai=${sampai}`)
export const ambilKalender = (dari: string, sampai: string): Promise<DataKalender | null> => ambil<DataKalender>(`/kalender?dari=${dari}&sampai=${sampai}`)
export const ambilInfo = (): Promise<InfoPortal | null> => ambil<InfoPortal>('/info')

/** Satu halaman info. `tidak-ada` = API menjawab 404 (halaman tidak ada atau disembunyikan); `null` = API tidak dapat dihubungi. */
export async function ambilHalaman(slug: string): Promise<HalamanInfo | 'tidak-ada' | null> {
  // Alamat sembarang tidak diteruskan ke API: setiap alamat unik melewati cache dan memakai jatah batas laju bersama.
  if (!SLUG_POLA.test(slug) || slug.length > 60) return 'tidak-ada'
  try {
    const res = await fetch(`${BASE}/api/publik/halaman/${encodeURIComponent(slug)}`, { next: { revalidate: DETIK_CACHE }, signal: AbortSignal.timeout(5000) })
    if (res.status === 404) return 'tidak-ada'
    if (!res.ok) return null
    return ((await res.json()) as { data: HalamanInfo }).data
  } catch {
    return null
  }
}
