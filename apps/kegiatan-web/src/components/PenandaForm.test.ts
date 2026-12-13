import { describe, it, expect } from 'vitest'
import { formDariPenanda, formPenandaBaru, kePermintaanPenanda } from './PenandaForm'
import type { PenandaKalender, ReferensiKalender } from '@/lib/tipe'

const ref: ReferensiKalender = {
  kategori: [{ id: 1, kode: 'gerejawi', label: 'Tahun Gerejawi' }, { id: 4, kode: 'gkj-jakarta', label: 'Kegiatan GKJ Jakarta' }],
  subkategori: [{ id: 2, kode: 'minggu-khusus', label: 'Minggu-Minggu Khusus' }],
  warna: [{ id: 3, kode: 'ungu', label: 'Ungu', hex: '#6B3FA0' }],
}

describe('formulir penanda', () => {
  it('formulir baru Internal (tertutup secara bawaan)', () => {
    expect(formPenandaBaru('2027-05-07', ref).visibilitas).toBe('INTERNAL')
  })
  it('formulir baru memakai tanggal terpilih dan kategori GKJ Jakarta sebagai awal', () => {
    expect(formPenandaBaru('2027-02-14', ref)).toMatchObject({ mulai: '2027-02-14', selesai: '', kategoriId: '4', subkategoriId: '2', warnaId: '', tentatif: false })
  })

  it('permintaan sah: selesai kosong menjadi null, tentatif menjadi status TENTATIF', () => {
    const r = kePermintaanPenanda({ ...formPenandaBaru('2027-02-14', ref), nama: ' HUT Sinode ', tentatif: true })
    expect('body' in r && r.body).toMatchObject({ nama: 'HUT Sinode', mulai: '2027-02-14', selesai: null, kategoriId: 4, warnaId: null, statusTanggal: 'TENTATIF' })
  })

  it.each([
    ['nama pendek', { nama: 'A' }],
    ['tanpa tanggal mulai', { nama: 'Natal', mulai: '' }],
    ['selesai sebelum mulai', { nama: 'Natal', mulai: '2027-02-14', selesai: '2027-02-10' }],
  ])('menolak %s', (_n, ubah) => {
    expect(kePermintaanPenanda({ ...formPenandaBaru('2027-02-14', ref), ...ubah })).toHaveProperty('galat')
  })

  it('rentang satu hari tampil sebagai selesai kosong saat diubah', () => {
    const p: PenandaKalender = { id: 1, kode: 'x', mulai: '2027-05-07', selesai: '2027-05-07', nama: 'n', keterangan: null, statusTanggal: 'TERKONFIRMASI', sumber: 'DOKUMEN', visibilitas: 'PUBLIK', kategori: ref.kategori[0]!, subkategori: ref.subkategori[0]!, warna: ref.warna[0]! }
    expect(formDariPenanda(p)).toMatchObject({ selesai: '', warnaId: '3' })
    expect(formDariPenanda({ ...p, selesai: '2027-05-15' }).selesai).toBe('2027-05-15')
  })
})
