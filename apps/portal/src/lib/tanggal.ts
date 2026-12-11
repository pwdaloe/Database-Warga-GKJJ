export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] as const
export const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const
export const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const

const POLA = /^\d{4}-\d{2}-\d{2}$/
export const tanggalValid = (s: string): boolean => POLA.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s
const keDate = (s: string): Date => new Date(`${s}T00:00:00Z`)
const dua = (n: number): string => String(n).padStart(2, '0')

/** Hari ini menurut WIB, bukan zona waktu server (UTC) atau peramban. */
export const hariIniWib = (sekarang: Date = new Date()): string => new Date(sekarang.getTime() + 7 * 3_600_000).toISOString().slice(0, 10)

export const tambahHari = (iso: string, n: number): string => new Date(keDate(iso).getTime() + n * 86_400_000).toISOString().slice(0, 10)
export const hariKe = (iso: string): number => keDate(iso).getUTCDay() // 0 = Minggu
export const bagian = (iso: string): { tahun: number; bulan: number; tanggal: number } => ({ tahun: Number(iso.slice(0, 4)), bulan: Number(iso.slice(5, 7)), tanggal: Number(iso.slice(8, 10)) })

/** "Minggu, 14 Februari 2027" */
export function tanggalPanjang(iso: string): string {
  const { tahun, bulan, tanggal } = bagian(iso)
  return `${NAMA_HARI[hariKe(iso)]}, ${tanggal} ${NAMA_BULAN[bulan - 1]} ${tahun}`
}
/** "14 Februari" */
export const tanggalSingkat = (iso: string): string => `${bagian(iso).tanggal} ${NAMA_BULAN[bagian(iso).bulan - 1]}`
/** "06:30" → "06.30" (gaya tulis Indonesia) */
export const jamIndo = (jam: string): string => jam.replace(':', '.')

/** Label hari relatif: "Hari ini", "Besok", atau nama hari panjang. */
export function labelHari(iso: string, hariIni: string): string {
  if (iso === hariIni) return 'Hari ini'
  if (iso === tambahHari(hariIni, 1)) return 'Besok'
  return tanggalPanjang(iso)
}

export interface SelHari { iso: string; tanggal: number; diBulanIni: boolean }
/** Kisi bulan, pekan dimulai Minggu. */
export function kisiBulan(tahun: number, bulan: number): SelHari[][] {
  const awal = new Date(Date.UTC(tahun, bulan - 1, 1))
  const mulai = awal.getTime() - awal.getUTCDay() * 86_400_000
  const pekan = Math.ceil((awal.getUTCDay() + new Date(Date.UTC(tahun, bulan, 0)).getUTCDate()) / 7)
  return Array.from({ length: pekan }, (_, p) => Array.from({ length: 7 }, (_, h) => {
    const d = new Date(mulai + (p * 7 + h) * 86_400_000)
    return { iso: d.toISOString().slice(0, 10), tanggal: d.getUTCDate(), diBulanIni: d.getUTCMonth() === bulan - 1 }
  }))
}

export const bulanIso = (tahun: number, bulan: number): string => `${tahun}-${dua(bulan)}`
export const bulanValid = (s: string): boolean => /^\d{4}-(0[1-9]|1[0-2])$/.test(s) && Number(s.slice(0, 4)) >= 2000 && Number(s.slice(0, 4)) <= 2100
export function geserBulan(tahun: number, bulan: number, n: number): { tahun: number; bulan: number } {
  const total = tahun * 12 + (bulan - 1) + n
  return { tahun: Math.floor(total / 12), bulan: (total % 12) + 1 }
}
