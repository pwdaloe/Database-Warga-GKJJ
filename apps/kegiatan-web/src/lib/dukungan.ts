import type { Dukungan } from './tipe'
import { PESAN_MASUKAN_PANDUAN, PESAN_MASUKAN_PANDUAN_ANONIM, PESAN_RESET_PASSWORD, PESAN_RESET_PASSWORD_TANPA_USERNAME } from './panduan'

/** Isi {nama} dan {unit}; placeholder yang tidak dikenal dibiarkan apa adanya. */
export function isiPesan(templat: string, konteks: { nama: string; unit: string | null }): string {
  return templat.replace(/\{nama\}/g, konteks.nama).replace(/\{unit\}/g, konteks.unit ?? 'tanpa unit')
}

/**
 * Tautan wa.me untuk "Kirim masukan" pada Panduan. `konteks` null = pengunjung belum masuk (pesan tanpa nama).
 * Mengabaikan templat pesan bantuan umum; hanya nomor dan status aktif yang dipakai.
 */
export function tautanMasukanPanduan(d: Dukungan | null | undefined, konteks: { nama: string; unit: string | null } | null): string | null {
  if (!d || !d.aktif || !d.nomor || !/^62\d{8,13}$/.test(d.nomor)) return null
  const pesan = konteks ? isiPesan(PESAN_MASUKAN_PANDUAN, konteks) : PESAN_MASUKAN_PANDUAN_ANONIM
  return `https://wa.me/${d.nomor}?text=${encodeURIComponent(pesan)}`
}

/** Tautan wa.me ke pusat bantuan, atau null bila dukungan nonaktif/nomor tidak valid. */
export function tautanDukungan(d: Dukungan | null | undefined, konteks: { nama: string; unit: string | null }): string | null {
  if (!d || !d.aktif || !d.nomor || !/^62\d{8,13}$/.test(d.nomor)) return null
  return `https://wa.me/${d.nomor}?text=${encodeURIComponent(isiPesan(d.pesan, konteks))}`
}

/** Tautan wa.me "minta reset password" untuk halaman masuk; username (bila sudah diisi) ikut di pesan. Null bila bantuan WhatsApp nonaktif. */
export function tautanResetPassword(d: Dukungan | null | undefined, username: string): string | null {
  if (!d || !d.aktif || !d.nomor || !/^62\d{8,13}$/.test(d.nomor)) return null
  const u = username.trim().slice(0, 50)
  const pesan = u ? PESAN_RESET_PASSWORD.replace('{username}', u) : PESAN_RESET_PASSWORD_TANPA_USERNAME
  return `https://wa.me/${d.nomor}?text=${encodeURIComponent(pesan)}`
}
