import type { PenandaKalender } from './tipe'

export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] as const
export const NAMA_HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const

const dua = (n: number): string => String(n).padStart(2, '0')
export const iso = (t: number, b: number, h: number): string => `${t}-${dua(b)}-${dua(h)}`

/** Hari ini menurut WIB (bukan zona waktu peramban), format YYYY-MM-DD. */
export const hariIniWib = (sekarang: Date = new Date()): string => new Date(sekarang.getTime() + 7 * 3_600_000).toISOString().slice(0, 10)

export interface SelHari { iso: string; tanggal: number; diBulanIni: boolean; hari: number } // hari: 0 = Minggu

/** Kisi bulan, pekan dimulai Minggu (hari terpenting gereja). Tiap pekan 7 sel; sel di luar bulan memakai tanggal bulan tetangga. */
export function kisiBulan(tahun: number, bulan: number): SelHari[][] {
  const awal = new Date(Date.UTC(tahun, bulan - 1, 1))
  const mulai = new Date(awal.getTime() - awal.getUTCDay() * 86_400_000)
  const jumlahHari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate()
  const pekan = Math.ceil((awal.getUTCDay() + jumlahHari) / 7)
  const hasil: SelHari[][] = []
  for (let p = 0; p < pekan; p++) {
    const baris: SelHari[] = []
    for (let h = 0; h < 7; h++) {
      const d = new Date(mulai.getTime() + (p * 7 + h) * 86_400_000)
      baris.push({ iso: d.toISOString().slice(0, 10), tanggal: d.getUTCDate(), diBulanIni: d.getUTCMonth() === bulan - 1, hari: h })
    }
    hasil.push(baris)
  }
  return hasil
}

export function rentangKisi(kisi: SelHari[][]): { dari: string; sampai: string } {
  return { dari: kisi[0]![0]!.iso, sampai: kisi[kisi.length - 1]![6]!.iso }
}

export function geserBulan(tahun: number, bulan: number, n: number): { tahun: number; bulan: number } {
  const total = tahun * 12 + (bulan - 1) + n
  return { tahun: Math.floor(total / 12), bulan: (total % 12) + 1 }
}

export const padaHari = (p: PenandaKalender, hari: string): boolean => p.mulai <= hari && hari <= p.selesai

/** "Minggu, 14 Februari 2027" */
export function tanggalPanjang(s: string): string {
  const d = new Date(`${s}T00:00:00Z`)
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getUTCDay()]!
  return `${hari}, ${d.getUTCDate()} ${NAMA_BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function rentangTeks(p: Pick<PenandaKalender, 'mulai' | 'selesai'>): string {
  if (p.mulai === p.selesai) return tanggalPanjang(p.mulai)
  return `${tanggalPanjang(p.mulai)} sampai ${tanggalPanjang(p.selesai)}`
}

/** Warna latar putih perlu garis tepi agar terlihat. */
export const perluTepi = (hex: string): boolean => hex.toUpperCase() === '#FFFFFF'
