import { describe, it, expect } from 'vitest'
import { geserBulan, hariIniWib, kisiBulan, padaHari, rentangKisi, rentangTeks, tanggalPanjang } from './kalender'
import type { PenandaKalender } from './tipe'

const p = (mulai: string, selesai: string): PenandaKalender => ({ id: 1, kode: 'x', mulai, selesai, nama: 'n', keterangan: null, statusTanggal: 'TERKONFIRMASI', sumber: 'MANUAL', visibilitas: 'PUBLIK', kategori: { id: 1, kode: 'k', label: 'K' }, subkategori: { id: 1, kode: 's', label: 'S' }, warna: null })

describe('kalender: kisi bulan', () => {
  it('Februari 2027 mulai Senin: pekan pertama diawali Minggu 31 Jan, 5 pekan', () => {
    const k = kisiBulan(2027, 2)
    expect(k).toHaveLength(5)
    expect(k[0]![0]).toMatchObject({ iso: '2027-01-31', diBulanIni: false, hari: 0 })
    expect(k[0]![1]).toMatchObject({ iso: '2027-02-01', diBulanIni: true })
    expect(k.at(-1)![6]!.iso).toBe('2027-03-06')
  })

  it('setiap pekan 7 sel dan kolom pertama selalu Minggu; semua tanggal bulan hadir sekali', () => {
    for (let b = 1; b <= 12; b++) {
      const k = kisiBulan(2027, b)
      for (const pekan of k) { expect(pekan).toHaveLength(7); expect(pekan[0]!.hari).toBe(0) }
      const dalam = k.flat().filter((s) => s.diBulanIni)
      expect(dalam).toHaveLength(new Date(Date.UTC(2027, b, 0)).getUTCDate())
    }
  })

  it('bulan yang dimulai Sabtu dengan 31 hari butuh 6 pekan (Mei 2027)', () => {
    expect(kisiBulan(2027, 5)).toHaveLength(6) // 1 Mei 2027 hari Sabtu, 31 hari
    expect(kisiBulan(2027, 8)).toHaveLength(5)
  })

  it('rentang untuk pengambilan data mencakup sel tetangga', () => {
    expect(rentangKisi(kisiBulan(2027, 2))).toEqual({ dari: '2027-01-31', sampai: '2027-03-06' })
  })
})

describe('kalender: bantuan', () => {
  it('geser bulan melewati pergantian tahun', () => {
    expect(geserBulan(2027, 12, 1)).toEqual({ tahun: 2028, bulan: 1 })
    expect(geserBulan(2027, 1, -1)).toEqual({ tahun: 2026, bulan: 12 })
    expect(geserBulan(2027, 6, 0)).toEqual({ tahun: 2027, bulan: 6 })
  })

  it('padaHari memeriksa rentang tertutup', () => {
    const t = p('2027-05-07', '2027-05-15')
    expect(padaHari(t, '2027-05-06')).toBe(false)
    expect(padaHari(t, '2027-05-07')).toBe(true)
    expect(padaHari(t, '2027-05-15')).toBe(true)
    expect(padaHari(t, '2027-05-16')).toBe(false)
  })

  it('tanggal panjang dan teks rentang dalam bahasa Indonesia', () => {
    expect(tanggalPanjang('2027-02-14')).toBe('Minggu, 14 Februari 2027')
    expect(rentangTeks(p('2027-03-26', '2027-03-26'))).toBe('Jumat, 26 Maret 2027')
    expect(rentangTeks(p('2027-05-07', '2027-05-15'))).toBe('Jumat, 7 Mei 2027 sampai Sabtu, 15 Mei 2027')
  })

  it('hari ini menurut WIB: pukul 20.00 UTC sudah esok hari di Jakarta', () => {
    expect(hariIniWib(new Date('2027-01-01T20:00:00Z'))).toBe('2027-01-02')
    expect(hariIniWib(new Date('2027-01-01T16:59:00Z'))).toBe('2027-01-01')
  })
})
