/** Tanggal kalender: kolom DATE dibaca/ditulis sebagai teks YYYY-MM-DD agar tidak bergeser oleh zona waktu. */

const POLA = /^\d{4}-\d{2}-\d{2}$/

/** True hanya bila teks berformat YYYY-MM-DD DAN tanggal itu ada (2027-02-30 ditolak). */
export function tanggalValid(s: string): boolean {
  if (!POLA.test(s)) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

export const keDate = (s: string): Date => new Date(`${s}T00:00:00Z`)
export const keIso = (d: Date): string => d.toISOString().slice(0, 10)

/** Pasangan (tahun, bulan) yang disentuh rentang [dari, sampai], untuk mencari tema bulan. */
export function bulanDalamRentang(dari: string, sampai: string): Array<{ tahun: number; bulan: number }> {
  const hasil: Array<{ tahun: number; bulan: number }> = []
  let t = Number(dari.slice(0, 4))
  let b = Number(dari.slice(5, 7))
  const tAkhir = Number(sampai.slice(0, 4))
  const bAkhir = Number(sampai.slice(5, 7))
  while (t < tAkhir || (t === tAkhir && b <= bAkhir)) {
    hasil.push({ tahun: t, bulan: b })
    b += 1
    if (b > 12) { b = 1; t += 1 }
  }
  return hasil
}

/** Selisih hari antara dua tanggal ISO (sampai - dari). */
export const selisihHari = (dari: string, sampai: string): number => Math.round((keDate(sampai).getTime() - keDate(dari).getTime()) / 86_400_000)
