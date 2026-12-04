import { describe, it, expect } from 'vitest'
import { BERLAKU_DARI_AWAL, JADWAL_RUTIN_AWAL } from '../../prisma/data/jadwalRutin.js'
import { jamKeMenit, jamValid, rencanakanPelaksanaan, tumpangTindih, type TemplatJadwal } from '../../src/domain/jadwal.js'

const templat: TemplatJadwal[] = JADWAL_RUTIN_AWAL.map((j, i) => ({ id: i + 1, nama: j.nama, hari: j.hari, mulaiMenit: jamKeMenit(j.jam), durasiMenit: j.durasiMenit, ruanganId: [...new Set(JADWAL_RUTIN_AWAL.map((x) => x.ruangan))].indexOf(j.ruangan) + 1, unitId: null, berlakuDari: BERLAKU_DARI_AWAL, berlakuSampai: null, aktif: true, ruanganAktif: true }))

describe('jadwal rutin awal', () => {
  it('tujuh kebaktian, semuanya Minggu, kode unik, jam valid', () => {
    expect(JADWAL_RUTIN_AWAL).toHaveLength(7)
    expect(new Set(JADWAL_RUTIN_AWAL.map((j) => j.kode)).size).toBe(7)
    for (const j of JADWAL_RUTIN_AWAL) { expect(j.hari).toBe(0); expect(jamValid(j.jam), j.kode).toBe(true) }
  })

  it('sesuai keterangan: jam, ruang, dan unit', () => {
    const per = Object.fromEntries(JADWAL_RUTIN_AWAL.map((j) => [j.nama, j]))
    expect(per['Ibadah Pagi']).toMatchObject({ jam: '06:30', ruangan: 'Ruang Ibadah', durasiMenit: 90 })
    expect(per['Ibadah Siang']).toMatchObject({ jam: '09:00', ruangan: 'Ruang Ibadah' })
    expect(per['Ibadah Sore']).toMatchObject({ jam: '17:00', ruangan: 'Ruang Ibadah' })
    expect(per['Kebaktian Anak']).toMatchObject({ jam: '07:00', ruangan: 'Ruang Ibadah Anak', unit: 'KOMAN', durasiMenit: 60 })
    expect(per['Kebaktian Pra Remaja']).toMatchObject({ jam: '07:00', ruangan: 'Ruang Pra Remaja', unit: 'KOMAN' }) // Pra Remaja masuk Komisi Anak
    expect(per['Kebaktian Remaja']).toMatchObject({ jam: '07:00', ruangan: 'Ruang Remaja', unit: 'KOREM' })
    expect(per['Kebaktian Pemuda']).toMatchObject({ jam: '09:00', ruangan: 'Ruang Pra Remaja', unit: 'KOMPA' })
  })

  it('tidak ada bentrok antar jadwal pada ruang yang sama (termasuk Ruang Pra Remaja 07.00 dan 09.00)', () => {
    for (let i = 0; i < JADWAL_RUTIN_AWAL.length; i++) for (let j = i + 1; j < JADWAL_RUTIN_AWAL.length; j++) {
      const a = JADWAL_RUTIN_AWAL[i]!, b = JADWAL_RUTIN_AWAL[j]!
      if (a.ruangan !== b.ruangan) continue
      expect(tumpangTindih({ mulai: jamKeMenit(a.jam), selesai: jamKeMenit(a.jam) + a.durasiMenit }, { mulai: jamKeMenit(b.jam), selesai: jamKeMenit(b.jam) + b.durasiMenit }), `${a.nama} vs ${b.nama}`).toBe(false)
    }
  })

  it('membuat 7 x 52 = 364 kebaktian untuk 2027 tanpa satu pun dilewati', () => {
    const r = rencanakanPelaksanaan({ templat, dari: '2027-01-01', sampai: '2027-12-31', sudahAda: new Set(), terpakai: [] })
    expect(r.baru).toHaveLength(364)
    expect(r.dilewati).toEqual([])
  })
})
