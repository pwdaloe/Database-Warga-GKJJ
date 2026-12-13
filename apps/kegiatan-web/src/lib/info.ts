/** Halaman info dan pengaturan portal jemaat: tipe dan pembantu di sisi pengurus. */

export interface HalamanInfo { id: number; slug: string; judul: string; isi: string; urutan: number; terbit: boolean; diubahPada: string }
export interface PengaturanPortal { siaranUrl: string | null; alamat: string | null; mapsUrl: string | null }

export const MAKS_ISI = 20_000

/** Tautan harus https. Dipakai untuk memberi tahu pengguna sebelum mengirim (peladen tetap memvalidasi). */
export function urlHttpsValid(v: string): boolean {
  if (v.trim() === '') return true
  try {
    const u = new URL(v.trim())
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password
  } catch {
    return false
  }
}

/** Alamat halaman yang akan dibuat dari judul (sama dengan aturan peladen), untuk ditampilkan sebagai petunjuk. */
export function slugDariJudul(judul: string): string {
  return judul.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/g, '')
}

export const SLUG_POLA = /^[a-z0-9]+(-[a-z0-9]+)*$/

export interface FormHalaman { judul: string; slug: string; isi: string; urutan: string; terbit: boolean }
export const formHalamanBaru = (urutan: number): FormHalaman => ({ judul: '', slug: '', isi: '', urutan: String(urutan), terbit: false })
export const formDariHalaman = (h: HalamanInfo): FormHalaman => ({ judul: h.judul, slug: h.slug, isi: h.isi, urutan: String(h.urutan), terbit: h.terbit })

export function kePermintaanHalaman(f: FormHalaman, baru: boolean): { body: Record<string, unknown> } | { galat: string } {
  if (f.judul.trim().length < 3) return { galat: 'Judul minimal 3 huruf.' }
  if (f.isi.trim().length < 10) return { galat: 'Isi minimal 10 karakter.' }
  if (f.isi.length > MAKS_ISI) return { galat: `Isi terlalu panjang (maksimal ${MAKS_ISI.toLocaleString('id-ID')} karakter).` }
  const slug = f.slug.trim()
  if (slug && !SLUG_POLA.test(slug)) return { galat: 'Alamat halaman hanya huruf kecil, angka, dan tanda hubung (mis. jam-pelayanan).' }
  if (baru && !slug && !slugDariJudul(f.judul)) return { galat: 'Judul perlu memuat huruf atau angka, atau isi alamat halaman secara manual.' }
  const urutan = Number(f.urutan)
  if (!Number.isInteger(urutan) || urutan < 0 || urutan > 999) return { galat: 'Urutan harus bilangan 0 sampai 999.' }
  return { body: { judul: f.judul.trim(), slug: slug || null, isi: f.isi, urutan, terbit: f.terbit } }
}
