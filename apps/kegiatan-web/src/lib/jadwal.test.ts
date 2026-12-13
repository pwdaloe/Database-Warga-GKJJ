import { describe, it, expect } from 'vitest'
import { awalPekan, formDariPelaksanaan, formPelaksanaanBaru, formRutinBaru, geserPekan, hariPekan, kebaktianUntukPelayan, kePermintaanPelaksanaan, kePermintaanRutin, labelPekan, LUAR_GEREJA, perubahanPelayan, tempatTeks } from './jadwal'
import type { Pelaksanaan } from './tipe'

describe('jadwal: pekan', () => {
  it('pekan dimulai Minggu; Minggu tetap dirinya sendiri', () => {
    expect(awalPekan('2027-01-03')).toBe('2027-01-03') // Minggu
    expect(awalPekan('2027-01-06')).toBe('2027-01-03') // Rabu
    expect(awalPekan('2027-01-02')).toBe('2026-12-27') // Sabtu, melewati tahun
  })
  it('tujuh hari berurutan dan geser pekan', () => {
    expect(hariPekan('2027-02-28')).toEqual(['2027-02-28', '2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-05', '2027-03-06'])
    expect(geserPekan('2027-01-03', 1)).toBe('2027-01-10')
    expect(geserPekan('2027-01-03', -1)).toBe('2026-12-27')
  })
  it('label pekan dalam satu bulan, lintas bulan, dan lintas tahun', () => {
    expect(labelPekan('2027-01-03')).toBe('3–9 Januari 2027')
    expect(labelPekan('2027-02-28')).toBe('28 Februari – 6 Maret 2027')
    expect(labelPekan('2026-12-27')).toBe('27 Desember 2026 – 2 Januari 2027')
  })
})

const pel: Pelaksanaan = { id: 1, jadwalRutinId: 3, tanggal: '2027-01-03', jamMulai: '06:30', jamSelesai: '08:00', nama: 'Ibadah Pagi', ruangan: { id: 1, nama: 'Ruang Ibadah' }, tempatLain: null, unit: null, status: 'TERKONFIRMASI', diubahManual: false, keterangan: null, visibilitas: 'PUBLIK', pelayan: null, siaran: false }

describe('jadwal: formulir kegiatan berjam', () => {
  const sah = { ...formPelaksanaanBaru('2027-01-10', '1'), nama: ' Rapat Majelis ', jamMulai: '19:00', jamSelesai: '21:00' }
  it('permintaan sah memangkas spasi dan memakai id ruangan', () => {
    const r = kePermintaanPelaksanaan(sah)
    expect('body' in r && r.body).toMatchObject({ nama: 'Rapat Majelis', ruanganId: 1, tempatLain: null, unitId: null, status: 'TERKONFIRMASI' })
  })
  it('di luar gereja butuh tempat; ruangan diabaikan', () => {
    expect(kePermintaanPelaksanaan({ ...sah, ruanganId: LUAR_GEREJA })).toHaveProperty('galat')
    const r = kePermintaanPelaksanaan({ ...sah, ruanganId: LUAR_GEREJA, tempatLain: 'Wisma Puncak' })
    expect('body' in r && r.body).toMatchObject({ ruanganId: null, tempatLain: 'Wisma Puncak' })
  })
  it.each([['nama pendek', { nama: 'A' }], ['tanpa jam', { jamMulai: '' }], ['selesai sebelum mulai', { jamMulai: '21:00', jamSelesai: '19:00' }], ['selesai sama dengan mulai', { jamSelesai: '19:00' }], ['tanpa tanggal', { tanggal: '' }]])('menolak %s', (_n, ubah) => {
    expect(kePermintaanPelaksanaan({ ...sah, ...ubah })).toHaveProperty('galat')
  })
  it('bolak-balik dari kegiatan yang ada; tempat teks', () => {
    expect(formDariPelaksanaan(pel)).toMatchObject({ ruanganId: '1', jamMulai: '06:30' })
    expect(formDariPelaksanaan({ ...pel, ruangan: null, tempatLain: 'Puncak' })).toMatchObject({ ruanganId: LUAR_GEREJA, tempatLain: 'Puncak' })
    expect(tempatTeks(pel)).toBe('Ruang Ibadah')
    expect(tempatTeks({ ruangan: null, tempatLain: 'Puncak' })).toBe('Puncak (luar gereja)')
  })
})

describe('jadwal: formulir jadwal rutin', () => {
  const sah = { ...formRutinBaru('2027-01-01'), nama: 'Kebaktian Anak', jamMulai: '07:00', ruanganId: '4', unitId: '5' }
  it('permintaan sah', () => {
    const r = kePermintaanRutin(sah, 3)
    expect('body' in r && r.body).toMatchObject({ nama: 'Kebaktian Anak', hari: 0, jamMulai: '07:00', durasiMenit: 60, ruanganId: 4, unitId: 5, berlakuSampai: null, urutan: 3 })
  })
  it.each([['tanpa ruangan', { ruanganId: '' }], ['durasi 5 menit', { durasiMenit: '5' }], ['durasi pecahan', { durasiMenit: '60,5' }], ['melewati tengah malam', { jamMulai: '23:30', durasiMenit: '60' }], ['berlaku sampai sebelum dari', { berlakuSampai: '2026-12-31' }], ['tanpa jam', { jamMulai: '' }]])('menolak %s', (_n, ubah) => {
    expect(kePermintaanRutin({ ...sah, ...ubah }, 0)).toHaveProperty('galat')
  })
})

describe('jadwal: visibilitas', () => {
  it('formulir baru Internal (tertutup secara bawaan); kegiatan Internal tetap Internal saat diubah dan dikirim ke server', () => {
    expect(formPelaksanaanBaru('2027-01-10', '1').visibilitas).toBe('INTERNAL')
    const f = { ...formDariPelaksanaan({ ...pel, visibilitas: 'INTERNAL' }) }
    const r = kePermintaanPelaksanaan(f)
    expect('body' in r && r.body.visibilitas).toBe('INTERNAL')
  })
})

describe('jadwal: pelayan firman sepekan', () => {
  const a = { ...pel, id: 1, pelayan: 'Pdt. A' }
  const b = { ...pel, id: 2, jamMulai: '09:00', pelayan: null }
  const batal = { ...pel, id: 3, status: 'DIBATALKAN' as const }
  const manual = { ...pel, id: 4, jadwalRutinId: null }
  it('hanya kebaktian rutin yang tidak dibatalkan, urut jam', () => {
    expect(kebaktianUntukPelayan([b, manual, batal, a]).map((p) => p.id)).toEqual([1, 2])
  })
  it('hanya yang berubah yang dikirim; kosong menjadi null', () => {
    expect(perubahanPelayan([a, b], { 1: ' Pdt. A ', 2: ' Pdt. B ' })).toEqual([{ id: 2, pelayan: 'Pdt. B' }])
    expect(perubahanPelayan([a, b], { 1: '  ' })).toEqual([{ id: 1, pelayan: null }])
    expect(perubahanPelayan([a, b], {})).toEqual([])
  })
})
