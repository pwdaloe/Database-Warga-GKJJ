import { describe, it, expect } from 'vitest'
import { kelompokkanPerHari, penandaPadaTanggal, saringanValid } from './agenda'
import type { Acara, Penanda } from './tipe'

const a = (o: Partial<Acara>): Acara => ({ id: 1, tanggal: '2027-02-14', jamMulai: '09:00', jamSelesai: '10:30', nama: 'Ibadah Siang', tempat: 'Ruang Ibadah', unit: null, jenis: 'IBADAH_UMUM', status: 'TERKONFIRMASI', pelayan: null, siaran: false, ...o })
const p = (o: Partial<Penanda>): Penanda => ({ id: 1, mulai: '2027-02-14', selesai: '2027-02-14', nama: 'Minggu Prapaskah I', tentatif: false, kategori: { kode: 'gerejawi', label: 'Tahun Gerejawi' }, warna: null, ...o })

describe('kelompokkanPerHari', () => {
  const acara = [a({ id: 3, jamMulai: '17:00' }), a({ id: 1, jamMulai: '06:30' }), a({ id: 2, jamMulai: '09:00' }), a({ id: 9, tanggal: '2027-02-13', jenis: 'KEGIATAN', nama: 'Katekisasi', jamMulai: '10:00' })]

  it('mengurutkan hari naik dan jam naik di dalam hari', () => {
    const h = kelompokkanPerHari(acara, [], '2027-02-10', '2027-02-20')
    expect(h.map((x) => x.tanggal)).toEqual(['2027-02-13', '2027-02-14'])
    expect(h[1]!.acara.map((x) => x.id)).toEqual([1, 2, 3])
  })
  it('hari kosong tidak ditampilkan, acara di luar rentang dibuang', () => {
    expect(kelompokkanPerHari(acara, [], '2027-02-15', '2027-02-20')).toEqual([])
  })
  it('saringan ibadah dan kegiatan', () => {
    expect(kelompokkanPerHari(acara, [], '2027-02-10', '2027-02-20', 'ibadah').map((x) => x.tanggal)).toEqual(['2027-02-14'])
    const k = kelompokkanPerHari(acara, [p({})], '2027-02-10', '2027-02-20', 'kegiatan')
    expect(k.map((x) => x.tanggal)).toEqual(['2027-02-13'])
    expect(k[0]!.penanda).toEqual([]) // penanda tidak ikut pada saringan kegiatan
  })
  it('penanda rentang muncul di setiap harinya, terpotong oleh rentang tampilan; hari hanya-penanda tetap tampil', () => {
    const h = kelompokkanPerHari([], [p({ mulai: '2027-02-08', selesai: '2027-02-12', nama: 'Pekan Doa' })], '2027-02-10', '2027-02-20')
    expect(h.map((x) => x.tanggal)).toEqual(['2027-02-10', '2027-02-11', '2027-02-12'])
  })
  it('acara dibatalkan tetap ada (tidak disembunyikan)', () => {
    const h = kelompokkanPerHari([a({ status: 'DIBATALKAN' })], [], '2027-02-10', '2027-02-20')
    expect(h[0]!.acara[0]!.status).toBe('DIBATALKAN')
  })
})

describe('lain-lain', () => {
  it('saringan tidak dikenal menjadi semua', () => {
    expect(saringanValid('ibadah')).toBe('ibadah')
    expect(saringanValid('<script>')).toBe('semua')
    expect(saringanValid(undefined)).toBe('semua')
  })
  it('penanda pada tanggal: inklusif di kedua ujung', () => {
    const r = p({ mulai: '2027-02-08', selesai: '2027-02-12' })
    expect(penandaPadaTanggal([r], '2027-02-08')).toHaveLength(1)
    expect(penandaPadaTanggal([r], '2027-02-12')).toHaveLength(1)
    expect(penandaPadaTanggal([r], '2027-02-13')).toHaveLength(0)
  })
})
