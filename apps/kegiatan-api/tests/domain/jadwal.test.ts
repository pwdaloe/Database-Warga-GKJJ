import { describe, it, expect } from 'vitest'
import { jamKeMenit, jamValid, menitKeJam, rencanakanPelaksanaan, tanggalBerhari, tumpangTindih, type TemplatJadwal } from '../../src/domain/jadwal.js'

const t = (o: Partial<TemplatJadwal> & { id: number }): TemplatJadwal => ({ nama: `J${o.id}`, hari: 0, mulaiMenit: 390, durasiMenit: 90, ruanganId: 1, unitId: null, berlakuDari: '2027-01-01', berlakuSampai: null, aktif: true, ruanganAktif: true, ...o })

describe('jadwal: jam', () => {
  it('format dan konversi', () => {
    expect(jamKeMenit('06:30')).toBe(390)
    expect(jamKeMenit('17:00')).toBe(1020)
    expect(menitKeJam(390)).toBe('06:30')
    expect(menitKeJam(0)).toBe('00:00')
    for (const j of ['00:00', '09:05', '23:59']) expect(jamValid(j), j).toBe(true)
    for (const j of ['24:00', '9:30', '09:60', '0930', '', '09:30:00']) expect(jamValid(j), j).toBe(false)
  })

  it('tumpang tindih setengah terbuka: selesai 08.00 tidak bentrok dengan mulai 08.00', () => {
    expect(tumpangTindih({ mulai: 390, selesai: 480 }, { mulai: 480, selesai: 570 })).toBe(false)
    expect(tumpangTindih({ mulai: 390, selesai: 480 }, { mulai: 479, selesai: 570 })).toBe(true)
    expect(tumpangTindih({ mulai: 390, selesai: 480 }, { mulai: 400, selesai: 410 })).toBe(true) // dalam
    expect(tumpangTindih({ mulai: 400, selesai: 410 }, { mulai: 390, selesai: 480 })).toBe(true) // simetris
  })
})

describe('jadwal: tanggal berhari', () => {
  it('semua Minggu 2027 = 52, dimulai 3 Januari dan berakhir 26 Desember', () => {
    const m = tanggalBerhari('2027-01-01', '2027-12-31', 0)
    expect(m).toHaveLength(52)
    expect(m[0]).toBe('2027-01-03')
    expect(m.at(-1)).toBe('2027-12-26')
  })
  it('batas inklusif dan rentang tanpa hari itu', () => {
    expect(tanggalBerhari('2027-01-03', '2027-01-03', 0)).toEqual(['2027-01-03'])
    expect(tanggalBerhari('2027-01-04', '2027-01-09', 0)).toEqual([])
    expect(tanggalBerhari('2027-01-01', '2027-01-31', 6)).toEqual(['2027-01-02', '2027-01-09', '2027-01-16', '2027-01-23', '2027-01-30'])
  })
})

describe('jadwal: rencanakan pelaksanaan', () => {
  const dasar = { dari: '2027-01-01', sampai: '2027-01-31', sudahAda: new Set<string>(), terpakai: [] }

  it('membuat satu baris per Minggu per jadwal dengan jam selesai dari durasi', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1 })] })
    expect(r.baru.map((x) => x.tanggal)).toEqual(['2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31'])
    expect(r.baru[0]).toMatchObject({ jadwalRutinId: 1, mulaiMenit: 390, selesaiMenit: 480, ruanganId: 1 })
  })

  it('idempoten: yang sudah ada (apa pun statusnya) tidak dibuat lagi dan dihitung', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1 })], sudahAda: new Set(['1|2027-01-10', '1|2027-01-17']) })
    expect(r.baru).toHaveLength(3)
    expect(r.sudahAda).toBe(2)
    expect(r.baru.map((x) => x.tanggal)).not.toContain('2027-01-10')
  })

  it('menghormati berlakuDari dan berlakuSampai, dan melewati jadwal nonaktif', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1, berlakuDari: '2027-01-15', berlakuSampai: '2027-01-24' }), t({ id: 2, aktif: false })] })
    expect(r.baru.map((x) => x.tanggal)).toEqual(['2027-01-17', '2027-01-24'])
  })

  it('jadwal berbeda di ruang yang sama tanpa irisan jam (Pra Remaja 07.00 dan Pemuda 09.00) sama-sama dibuat', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1, mulaiMenit: 420, durasiMenit: 60 }), t({ id: 2, mulaiMenit: 540, durasiMenit: 60 })] })
    expect(r.dilewati).toEqual([])
    expect(r.baru).toHaveLength(10)
  })

  it('bentrok dengan kegiatan yang sudah terpakai dilewati dan dilaporkan dengan alasan, bukan ditimpa', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1 })], terpakai: [{ ruanganId: 1, tanggal: '2027-01-10', mulai: 420, selesai: 480, nama: 'Rapat Majelis' }] })
    expect(r.baru.map((x) => x.tanggal)).not.toContain('2027-01-10')
    expect(r.dilewati).toEqual([{ tanggal: '2027-01-10', nama: 'J1', alasan: 'Bentrok dengan Rapat Majelis (07:00-08:00)' }])
  })

  it('bentrok antar jadwal rutin di ruang sama: yang lebih pagi menang, yang lain dilaporkan', () => {
    const r = rencanakanPelaksanaan({ ...dasar, templat: [t({ id: 1, mulaiMenit: 390 }), t({ id: 2, mulaiMenit: 420 })], sampai: '2027-01-03' })
    expect(r.baru.map((x) => x.jadwalRutinId)).toEqual([1])
    expect(r.dilewati).toHaveLength(1)
    expect(r.dilewati[0]!.alasan).toContain('Bentrok dengan J1')
  })

  it('ruang berbeda pada jam sama tidak bentrok; ruangan nonaktif dilewati dengan alasan', () => {
    const a = rencanakanPelaksanaan({ ...dasar, sampai: '2027-01-03', templat: [t({ id: 1, ruanganId: 1 }), t({ id: 2, ruanganId: 2 })] })
    expect(a.baru).toHaveLength(2)
    const b = rencanakanPelaksanaan({ ...dasar, sampai: '2027-01-03', templat: [t({ id: 3, ruanganId: 3, ruanganAktif: false })] })
    expect(b.baru).toEqual([])
    expect(b.dilewati[0]!.alasan).toBe('Ruangan nonaktif')
  })
})
