/** Aturan halaman info portal dan tautan luar. */

/** Pengenal di alamat portal: huruf kecil, angka, tanda hubung (mis. "jam-pelayanan-kantor"). */
export const SLUG_POLA = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** Membuat pengenal dari judul: huruf kecil ASCII dipisah tanda hubung, maksimal 60 karakter. */
export function slugDariJudul(judul: string): string {
  return judul
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

/** URL tautan harus https dan tanpa kredensial; selain itu (javascript:, data:, http:) ditolak. */
export function urlHttpsAman(v: string): boolean {
  try {
    const u = new URL(v)
    return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.')
  } catch {
    return false
  }
}
