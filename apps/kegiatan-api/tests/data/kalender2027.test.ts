import { describe, it, expect } from 'vitest'
import { KATEGORI_KALENDER, PENANDA_2027, SUBKATEGORI_KALENDER, TEMA_BULAN_2027, WARNA_LITURGI } from '../../prisma/data/kalender2027.js'
import { tanggalValid, keDate } from '../../src/domain/kalender.js'

/** Paskah (algoritma Gregorian anonim) untuk memeriksa tanggal liturgi tahun 2027. */
function paskah(tahun: number): Date {
  const a = tahun % 19, b = Math.floor(tahun / 100), c = tahun % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const bulan = Math.floor((h + l - 7 * m + 114) / 31), hari = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(tahun, bulan - 1, hari))
}
const geser = (d: Date, n: number): string => new Date(d.getTime() + n * 86_400_000).toISOString().slice(0, 10)
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

describe('data kalender 2027', () => {
  it('62 penanda dan 6 tema bulan, kode unik', () => {
    expect(PENANDA_2027).toHaveLength(62)
    expect(TEMA_BULAN_2027).toHaveLength(6)
    expect(new Set(PENANDA_2027.map((p) => p.kode)).size).toBe(62)
    expect(new Set(TEMA_BULAN_2027.map((p) => p.kode)).size).toBe(6)
  })

  it('tanggal valid, selesai tidak sebelum mulai, seluruhnya di tahun 2027', () => {
    for (const p of PENANDA_2027) {
      expect(tanggalValid(p.mulai) && tanggalValid(p.selesai), p.kode).toBe(true)
      expect(p.selesai >= p.mulai, p.kode).toBe(true)
      expect(p.mulai.startsWith('2027-'), p.kode).toBe(true)
    }
  })

  it('rujukan kategori, subkategori, dan warna ada di master', () => {
    const k = new Set(KATEGORI_KALENDER.map((x) => x.kode)), s = new Set(SUBKATEGORI_KALENDER.map((x) => x.kode)), w = new Set(WARNA_LITURGI.map((x) => x.kode))
    for (const p of PENANDA_2027) {
      expect(k.has(p.kategori), p.kode).toBe(true)
      expect(s.has(p.subkategori), p.kode).toBe(true)
      if (p.warna) expect(w.has(p.warna), p.kode).toBe(true)
    }
    for (const t of TEMA_BULAN_2027) expect(k.has(t.kategori), t.kode).toBe(true)
  })

  it('hex warna liturgi valid', () => {
    for (const w of WARNA_LITURGI) expect(w.hex).toMatch(/^#[0-9A-F]{6}$/)
  })

  it('tanggal liturgi bergerak cocok dengan Paskah 2027 (28 Maret)', () => {
    const p = paskah(2027)
    expect(p.toISOString().slice(0, 10)).toBe('2027-03-28')
    const tanggalDari = (nama: string) => PENANDA_2027.find((x) => x.nama === nama)?.mulai
    expect(tanggalDari('Paskah')).toBe(geser(p, 0))
    expect(tanggalDari('Rabu Abu')).toBe(geser(p, -46))
    expect(tanggalDari('Minggu Prapaskah I')).toBe(geser(p, -42))
    expect(tanggalDari('Minggu Palma')).toBe(geser(p, -7))
    expect(tanggalDari('Kamis Putih')).toBe(geser(p, -3))
    expect(tanggalDari('Jumat Agung')).toBe(geser(p, -2))
    expect(tanggalDari('Kenaikan Tuhan Yesus')).toBe(geser(p, 39))
    expect(tanggalDari('Pentakosta')).toBe(geser(p, 49))
    expect(tanggalDari('Minggu Trinitas')).toBe(geser(p, 56))
  })

  it('penanda "Minggu ..." jatuh pada hari Minggu', () => {
    for (const p of PENANDA_2027.filter((x) => /^Minggu /.test(x.nama))) expect(HARI[keDate(p.mulai).getUTCDay()], `${p.kode} ${p.nama}`).toBe('Minggu')
  })

  it('HPKD/HPII jatuh pada Minggu pertama Oktober dan keterangannya memuat kepanjangan', () => {
    const p = PENANDA_2027.find((x) => x.nama === 'HPKD/HPII')!
    expect(p.mulai).toBe('2027-10-03')
    expect(HARI[keDate(p.mulai).getUTCDay()]).toBe('Minggu')
    expect(p.keterangan).toContain('Hari Perjamuan Kudus se-Dunia')
    expect(p.keterangan).toContain('Hari Pekabaran Injil Indonesia')
  })

  it('tanggal turunan ditandai TURUNAN, sisanya DOKUMEN; tema Hari Doa Alkitab belum pasti', () => {
    expect(PENANDA_2027.filter((p) => p.sumber === 'TURUNAN')).toHaveLength(8)
    expect(TEMA_BULAN_2027.filter((t) => t.tanggalBelumPasti).map((t) => t.kode)).toEqual(['BLN-2027-09B'])
  })
})
