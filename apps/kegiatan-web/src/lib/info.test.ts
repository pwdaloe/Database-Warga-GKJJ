import { describe, it, expect } from 'vitest'
import { formHalamanBaru, kePermintaanHalaman, slugDariJudul, urlHttpsValid } from './info'

describe('urlHttpsValid', () => {
  it('kosong boleh; hanya https', () => {
    expect(urlHttpsValid('')).toBe(true)
    expect(urlHttpsValid('https://www.youtube.com/@gkjjakarta/live')).toBe(true)
    for (const u of ['http://youtube.com', 'javascript:alert(1)', 'youtube.com', 'https://a:b@youtube.com']) expect(urlHttpsValid(u)).toBe(false)
  })
})

describe('slugDariJudul', () => {
  it('sama dengan aturan peladen', () => {
    expect(slugDariJudul('Pelayanan Kantor dan Piket Pendeta')).toBe('pelayanan-kantor-dan-piket-pendeta')
    expect(slugDariJudul('!!!')).toBe('')
  })
})

describe('kePermintaanHalaman', () => {
  const sah = { ...formHalamanBaru(3), judul: 'Jam Kantor', isi: 'Selasa 09.00 – 17.00' }
  it('menyusun badan permintaan; alamat kosong menjadi null (dibuat peladen)', () => {
    expect(kePermintaanHalaman(sah, true)).toEqual({ body: { judul: 'Jam Kantor', slug: null, isi: 'Selasa 09.00 – 17.00', urutan: 3, terbit: false } })
  })
  it('menolak judul/isi pendek, alamat tidak sah, urutan salah, dan isi terlalu panjang', () => {
    for (const o of [{ judul: 'ab' }, { isi: 'pendek' }, { slug: 'Tidak Sah' }, { urutan: '1000' }, { urutan: 'x' }, { isi: 'x'.repeat(20_001) }]) {
      expect('galat' in kePermintaanHalaman({ ...sah, ...o }, true)).toBe(true)
    }
  })
  it('judul tanpa huruf wajib alamat manual saat baru, tetapi tidak saat mengubah', () => {
    expect('galat' in kePermintaanHalaman({ ...sah, judul: '!!!' }, true)).toBe(true)
    expect('galat' in kePermintaanHalaman({ ...sah, judul: '!!!', slug: 'jam-kantor' }, true)).toBe(false)
    expect('galat' in kePermintaanHalaman({ ...sah, judul: '!!!' }, false)).toBe(false)
  })
})
