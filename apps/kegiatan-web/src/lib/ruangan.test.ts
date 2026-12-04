import { describe, it, expect } from 'vitest'
import { FORM_KOSONG, daftarFasilitas, dariRuangan, keAngka, kePermintaan } from './ruangan'

describe('ruangan: konversi formulir', () => {
  it('angka: kosong null, koma desimal diterima, bukan angka NaN', () => {
    expect(keAngka('')).toBeNull()
    expect(keAngka('  ')).toBeNull()
    expect(keAngka('150,5')).toBe(150.5)
    expect(Number.isNaN(keAngka('abc'))).toBe(true)
  })

  it('fasilitas dipisah baris atau koma, dirapikan, tanpa duplikat', () => {
    expect(daftarFasilitas('Proyektor, AC\n\n Sound system \nAC')).toEqual(['Proyektor', 'AC', 'Sound system'])
  })

  it('hanya nama sudah cukup', () => {
    const r = kePermintaan({ ...FORM_KOSONG, nama: ' Ruang Rapat ' }, 3)
    expect('body' in r && r.body).toMatchObject({ nama: 'Ruang Rapat', luasM2: null, kapasitas: null, fasilitas: [], konfigurasi: [], urutan: 3, aktif: true })
  })

  it('menolak luas atau kapasitas tidak sah', () => {
    expect(kePermintaan({ ...FORM_KOSONG, nama: 'X', luasM2: '0' }, 0)).toHaveProperty('galat')
    expect(kePermintaan({ ...FORM_KOSONG, nama: 'X', kapasitas: '12,5' }, 0)).toHaveProperty('galat')
    expect(kePermintaan({ ...FORM_KOSONG, nama: 'X', kapasitas: 'banyak' }, 0)).toHaveProperty('galat')
  })

  it('konfigurasi: baris kosong dilewati, tanpa nama ditolak, kapasitas tidak sah ditolak', () => {
    const ok = kePermintaan({ ...FORM_KOSONG, nama: 'X', konfigurasi: [{ nama: '', kapasitas: '', keterangan: '' }, { nama: 'Teater', kapasitas: '120', keterangan: '' }] }, 0)
    expect('body' in ok && (ok.body['konfigurasi'] as unknown[]).length).toBe(1)
    expect(kePermintaan({ ...FORM_KOSONG, nama: 'X', konfigurasi: [{ nama: '', kapasitas: '10', keterangan: '' }] }, 0)).toHaveProperty('galat')
    expect(kePermintaan({ ...FORM_KOSONG, nama: 'X', konfigurasi: [{ nama: 'Kelas', kapasitas: '-2', keterangan: '' }] }, 0)).toHaveProperty('galat')
  })

  it('dariRuangan lalu kePermintaan mempertahankan isi (bolak-balik)', () => {
    const f = dariRuangan({ id: 1, kode: 'RSG', nama: 'Ruang Serba Guna', lokasi: 'Lantai 1', deskripsi: null, luasM2: 150.5, kapasitas: 120, fasilitas: ['AC', 'Proyektor'], konfigurasi: [{ nama: 'Teater', kapasitas: 120, keterangan: null }], catatan: null, urutan: 1, aktif: false })
    const r = kePermintaan(f, 1)
    expect('body' in r && r.body).toMatchObject({ kode: 'RSG', luasM2: 150.5, kapasitas: 120, fasilitas: ['AC', 'Proyektor'], aktif: false, konfigurasi: [{ nama: 'Teater', kapasitas: 120, keterangan: '' }] })
  })
})
