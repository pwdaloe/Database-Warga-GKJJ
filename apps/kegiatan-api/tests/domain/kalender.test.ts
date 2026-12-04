import { describe, it, expect } from 'vitest'
import { bulanDalamRentang, keDate, keIso, selisihHari, tanggalValid } from '../../src/domain/kalender.js'

describe('kalender: tanggal', () => {
  it('menerima tanggal yang ada dan menolak yang tidak ada atau salah format', () => {
    expect(tanggalValid('2027-02-28')).toBe(true)
    expect(tanggalValid('2028-02-29')).toBe(true) // kabisat
    for (const s of ['2027-02-29', '2027-02-30', '2027-13-01', '2027-00-10', '27-01-01', '2027-1-1', '2027-01-01T00:00:00Z', '', 'besok']) expect(tanggalValid(s), s).toBe(false)
  })

  it('bolak-balik Date tidak bergeser (aman untuk WIB)', () => {
    for (const s of ['2027-01-01', '2027-12-31', '2027-03-28']) expect(keIso(keDate(s))).toBe(s)
  })

  it('selisih hari', () => {
    expect(selisihHari('2027-01-01', '2027-01-01')).toBe(0)
    expect(selisihHari('2027-02-28', '2027-03-01')).toBe(1)
    expect(selisihHari('2027-01-01', '2027-12-31')).toBe(364)
    expect(selisihHari('2027-03-02', '2027-03-01')).toBe(-1)
  })

  it('bulan dalam rentang, melewati pergantian tahun', () => {
    expect(bulanDalamRentang('2027-12-20', '2028-02-03')).toEqual([{ tahun: 2027, bulan: 12 }, { tahun: 2028, bulan: 1 }, { tahun: 2028, bulan: 2 }])
    expect(bulanDalamRentang('2027-05-31', '2027-05-31')).toEqual([{ tahun: 2027, bulan: 5 }])
  })
})
