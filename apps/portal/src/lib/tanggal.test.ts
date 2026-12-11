import { describe, it, expect } from 'vitest'
import { bulanValid, geserBulan, hariIniWib, jamIndo, kisiBulan, labelHari, tambahHari, tanggalPanjang, tanggalValid } from './tanggal'

describe('tanggal', () => {
  it('hari ini memakai WIB: 23.30 UTC Sabtu sudah Minggu', () => {
    expect(hariIniWib(new Date('2027-02-13T23:30:00Z'))).toBe('2027-02-14')
    expect(hariIniWib(new Date('2027-02-14T16:59:00Z'))).toBe('2027-02-14')
    expect(hariIniWib(new Date('2027-02-14T17:00:00Z'))).toBe('2027-02-15')
  })
  it('format panjang dan jam gaya Indonesia', () => {
    expect(tanggalPanjang('2027-02-14')).toBe('Minggu, 14 Februari 2027')
    expect(jamIndo('06:30')).toBe('06.30')
  })
  it('label hari relatif', () => {
    expect(labelHari('2027-02-14', '2027-02-14')).toBe('Hari ini')
    expect(labelHari('2027-02-15', '2027-02-14')).toBe('Besok')
    expect(labelHari('2027-02-21', '2027-02-14')).toBe('Minggu, 21 Februari 2027')
  })
  it('tambah hari melewati akhir bulan dan tahun', () => {
    expect(tambahHari('2027-12-31', 1)).toBe('2028-01-01')
    expect(tambahHari('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('validasi tanggal dan bulan', () => {
    expect(tanggalValid('2027-02-30')).toBe(false)
    expect(bulanValid('2027-13')).toBe(false)
    expect(bulanValid('2027-02')).toBe(true)
    expect(bulanValid("2027-02'; drop")).toBe(false)
  })
  it('kisi Februari 2027: mulai Minggu 31 Jan, 5 pekan, Minggu pertama pada kolom 0', () => {
    const k = kisiBulan(2027, 2)
    expect(k).toHaveLength(5)
    expect(k[0]![0]).toMatchObject({ iso: '2027-01-31', diBulanIni: false })
    expect(k[0]![1]).toMatchObject({ iso: '2027-02-01', diBulanIni: true })
    expect(k[4]![6]!.iso).toBe('2027-03-06')
  })
  it('geser bulan lintas tahun', () => {
    expect(geserBulan(2027, 1, -1)).toEqual({ tahun: 2026, bulan: 12 })
    expect(geserBulan(2027, 12, 1)).toEqual({ tahun: 2028, bulan: 1 })
  })
})
