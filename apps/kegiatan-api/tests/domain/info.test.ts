import { describe, it, expect } from 'vitest'
import { SLUG_POLA, slugDariJudul, urlHttpsAman } from '../../src/domain/info.js'
import { HALAMAN_INFO_AWAL } from '../../prisma/data/halamanInfo.js'

describe('slugDariJudul', () => {
  it('membuat alamat halaman huruf kecil bertanda hubung', () => {
    expect(slugDariJudul('Pelayanan Kantor dan Piket Pendeta')).toBe('pelayanan-kantor-dan-piket-pendeta')
    expect(slugDariJudul('  Tata Cara: Persembahan!! ')).toBe('tata-cara-persembahan')
    expect(slugDariJudul('Café Müller')).toBe('cafe-muller')
  })
  it('tidak lebih dari 60 karakter dan tidak berakhir tanda hubung; judul tanpa huruf menghasilkan kosong', () => {
    const s = slugDariJudul('kata '.repeat(30))
    expect(s.length).toBeLessThanOrEqual(60)
    expect(s.endsWith('-')).toBe(false)
    expect(slugDariJudul('!!!')).toBe('')
  })
  it('hasilnya selalu lolos pola alamat', () => {
    for (const j of ['Warta 13 Desember 2026', 'Kelas TUMBUH', 'A']) expect(SLUG_POLA.test(slugDariJudul(j))).toBe(true)
  })
})

describe('urlHttpsAman', () => {
  it('hanya https tanpa kredensial', () => {
    expect(urlHttpsAman('https://www.youtube.com/@gkjjakarta/live')).toBe(true)
    for (const u of ['http://youtube.com', 'javascript:alert(1)', 'data:text/html,x', 'https://user:pw@youtube.com', 'https://localhost', 'youtube.com', '//youtube.com']) expect(urlHttpsAman(u)).toBe(false)
  })
})

describe('draf halaman info awal', () => {
  it('alamat halaman sah dan unik, urutan unik', () => {
    const slug = HALAMAN_INFO_AWAL.map((h) => h.slug)
    expect(new Set(slug).size).toBe(slug.length)
    for (const s of slug) expect(SLUG_POLA.test(s)).toBe(true)
    expect(new Set(HALAMAN_INFO_AWAL.map((h) => h.urutan)).size).toBe(slug.length)
  })
  it('tidak memuat data pribadi yang tidak boleh tayang publik', () => {
    const semua = HALAMAN_INFO_AWAL.map((h) => h.isi).join('\n')
    for (const terlarang of ['SUBARDJO', 'Sumarah (08', 'warga sakit', 'atestasi keluar', '0812', '0815', '0852']) expect(semua).not.toContain(terlarang)
  })
})
