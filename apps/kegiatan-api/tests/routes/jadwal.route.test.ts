import 'express-async-errors'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import { buatPrisma, masuk, pengguna, type PenggunaUji } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

const ruang = { id: 1, nama: 'Ruang Ibadah', aktif: true }
const unit = { id: 5, kode: 'KOMAN', nama: 'Komisi Anak', singkatan: 'Anak' }
const rutinDb = (o: object = {}) => ({ id: 1, kode: 'RUTIN-IBADAH-PAGI', nama: 'Ibadah Pagi', jenis: 'IBADAH_UMUM', hari: 0, mulaiMenit: 390, durasiMenit: 90, ruanganId: 1, unitId: null, berlakuDari: new Date('2027-01-01T00:00:00Z'), berlakuSampai: null, urutan: 0, aktif: true, ruangan: ruang, unit: null, ...o })
const pelDb = (o: object = {}) => ({ id: 7, jadwalRutinId: 1, tanggal: new Date('2027-01-03T00:00:00Z'), mulaiMenit: 390, selesaiMenit: 480, nama: 'Ibadah Pagi', ruanganId: 1, tempatLain: null, unitId: null, status: 'TERKONFIRMASI', diubahManual: false, keterangan: null, ruangan: ruang, unit: null, ...o })

beforeEach(() => {
  vi.clearAllMocks()
  prisma.logAudit.create.mockResolvedValue({})
  prisma.$transaction.mockImplementation(async (fn: (tx: unknown) => unknown) => fn(prisma))
  prisma.$executeRaw.mockResolvedValue(1)
  prisma.ruangan.findUnique.mockResolvedValue(ruang)
  prisma.unit.findUnique.mockResolvedValue(unit)
  prisma.jadwalRutin.findMany.mockResolvedValue([])
  prisma.jadwalRutin.create.mockImplementation(async ({ data }: any) => rutinDb({ ...data, id: 9, berlakuDari: data.berlakuDari }))
  prisma.jadwalRutin.update.mockImplementation(async ({ data }: any) => rutinDb({ ...data }))
  prisma.pelaksanaan.findMany.mockResolvedValue([])
  prisma.pelaksanaan.findFirst.mockResolvedValue(null)
  prisma.pelaksanaan.create.mockImplementation(async ({ data }: any) => pelDb({ ...data, id: 11, jadwalRutinId: null }))
  prisma.pelaksanaan.update.mockImplementation(async ({ data }: any) => pelDb({ ...data }))
  prisma.pelaksanaan.createMany.mockResolvedValue({ count: 0 })
})

const BOLEH: PenggunaUji['peran'][] = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR']
const TIDAK: PenggunaUji['peran'][] = ['MAJELIS', 'KOORDINATOR_BIDANG', 'PENGURUS_UPK', 'LP4WG', 'MINISTERIUM']
const as = (p: PenggunaUji['peran']) => masuk(prisma, pengguna(p))
const badanRutin = { nama: 'Ibadah Pagi', jenis: 'IBADAH_UMUM', hari: 0, jamMulai: '06:30', durasiMenit: 90, ruanganId: 1, berlakuDari: '2027-01-01' }
const badanPel = { nama: 'Rapat Majelis', tanggal: '2027-01-10', jamMulai: '19:00', jamSelesai: '21:00', ruanganId: 1 }

describe('jadwal: membaca', () => {
  it('daftar jadwal rutin dengan jam dan jam selesai terhitung', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue([rutinDb()])
    const res = await request(app).get('/api/jadwal/rutin').set(as('PENGURUS_UPK'))
    expect(res.status).toBe(200)
    expect(res.body.data[0]).toMatchObject({ nama: 'Ibadah Pagi', hari: 0, jamMulai: '06:30', jamSelesai: '08:00', durasiMenit: 90, berlakuDari: '2027-01-01', berlakuSampai: null })
    expect(res.body.meta.bolehKelola).toBe(false)
  })

  it('pelaksanaan berformat tanggal teks dan jam HH:MM, diminta per rentang', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([pelDb()])
    const res = await request(app).get('/api/jadwal?dari=2027-01-03&sampai=2027-01-09').set(as('SEKRETARIAT'))
    expect(res.body.data[0]).toMatchObject({ tanggal: '2027-01-03', jamMulai: '06:30', jamSelesai: '08:00', ruangan: { nama: 'Ruang Ibadah' }, status: 'TERKONFIRMASI' })
    expect(res.body.meta.bolehKelola).toBe(true)
    const w = prisma.pelaksanaan.findMany.mock.calls[0][0].where.tanggal
    expect([w.gte.toISOString(), w.lte.toISOString()]).toEqual(['2027-01-03T00:00:00.000Z', '2027-01-09T00:00:00.000Z'])
  })

  it.each([['tanpa parameter', ''], ['terbalik', '?dari=2027-02-01&sampai=2027-01-01'], ['terlalu panjang', '?dari=2027-01-01&sampai=2028-12-31'], ['tanggal tidak ada', '?dari=2027-02-30&sampai=2027-03-01']])('menolak rentang %s → 400', async (_n, qs) => {
    expect((await request(app).get(`/api/jadwal${qs}`).set(as('ADMIN'))).status).toBe(400)
  })

  it('tanpa login → 401', async () => {
    expect((await request(app).get('/api/jadwal/rutin')).status).toBe(401)
  })
})

describe('jadwal: hak menulis', () => {
  const tulis: Array<[string, string, object?]> = [
    ['post', '/api/jadwal/rutin', badanRutin], ['put', '/api/jadwal/rutin/1', badanRutin], ['post', '/api/jadwal/buat', { dari: '2027-01-01', sampai: '2027-12-31' }],
    ['post', '/api/jadwal', badanPel], ['put', '/api/jadwal/1', badanPel], ['delete', '/api/jadwal/1'],
  ]
  for (const [method, path, body] of tulis) for (const peran of TIDAK) {
    it(`${method.toUpperCase()} ${path} oleh ${peran} → 403 dan tidak menulis`, async () => {
      const res = await (request(app) as any)[method](path).set(as(peran)).send(body)
      expect(res.status).toBe(403)
      for (const m of [prisma.jadwalRutin, prisma.pelaksanaan]) for (const f of ['create', 'createMany', 'update', 'delete']) if (m[f]) expect(m[f]).not.toHaveBeenCalled()
      expect(prisma.logAudit.create).not.toHaveBeenCalled()
    })
  }
})

describe('jadwal rutin: menulis', () => {
  for (const peran of BOLEH) it(`${peran} menambah jadwal rutin: jam menjadi menit, kode RUTIN-…, audit tercatat`, async () => {
    const res = await request(app).post('/api/jadwal/rutin').set(as(peran)).send(badanRutin)
    expect(res.status).toBe(201)
    const data = prisma.jadwalRutin.create.mock.calls[0][0].data
    expect(data).toMatchObject({ mulaiMenit: 390, durasiMenit: 90, ruanganId: 1, unitId: null, aktif: true })
    expect(data.kode).toMatch(/^RUTIN-/)
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('BUAT_JADWAL_RUTIN')
  })

  it.each([
    ['hari di luar 0-6', { hari: 7 }], ['jam salah', { jamMulai: '6:30' }], ['durasi terlalu pendek', { durasiMenit: 5 }],
    ['melewati tengah malam', { jamMulai: '23:00', durasiMenit: 90 }], ['berlaku sampai sebelum dari', { berlakuSampai: '2026-12-31' }], ['jenis tidak dikenal', { jenis: 'ACARA' }],
  ])('menolak %s → 400', async (_n, ubah) => {
    expect((await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send({ ...badanRutin, ...ubah })).status).toBe(400)
    expect(prisma.jadwalRutin.create).not.toHaveBeenCalled()
  })

  it('ruangan nonaktif atau tidak ada → 400', async () => {
    prisma.ruangan.findUnique.mockResolvedValueOnce({ ...ruang, aktif: false })
    expect((await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send(badanRutin)).status).toBe(400)
    prisma.ruangan.findUnique.mockResolvedValueOnce(null)
    expect((await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send(badanRutin)).status).toBe(400)
  })

  it('bentrok dengan jadwal rutin lain di ruang dan hari yang sama → 409; berbeda jam tidak', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue([rutinDb({ id: 2, nama: 'Ibadah Siang', mulaiMenit: 540 })])
    const bentrok = await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send({ ...badanRutin, jamMulai: '10:00' })
    expect(bentrok.status).toBe(409)
    expect(bentrok.body.error).toContain('Ibadah Siang')
    expect((await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send(badanRutin)).status).toBe(201) // 06.30-08.00 vs 09.00-10.30
  })

  it('periode berlaku yang tidak beririsan tidak dianggap bentrok', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue([rutinDb({ id: 2, berlakuDari: new Date('2027-01-01T00:00:00Z'), berlakuSampai: new Date('2027-06-30T00:00:00Z') })])
    const res = await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send({ ...badanRutin, berlakuDari: '2027-07-01' })
    expect(res.status).toBe(201)
  })

  it('mengubah jadwal rutin: pemeriksaan bentrok mengecualikan dirinya sendiri', async () => {
    await request(app).put('/api/jadwal/rutin/3').set(as('SEKRETARIAT')).send(badanRutin)
    expect(prisma.jadwalRutin.findMany.mock.calls[0][0].where.NOT).toEqual({ id: 3 })
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('UBAH_JADWAL_RUTIN')
  })
})

describe('jadwal: membuat kebaktian per tanggal', () => {
  const templat = [rutinDb()]
  it('membuat 5 kebaktian Minggu Januari 2027, mengunci ruangan, dan melaporkan hasil', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue(templat)
    const res = await request(app).post('/api/jadwal/buat').set(as('KEPALA_KANTOR')).send({ dari: '2027-01-01', sampai: '2027-01-31' })
    expect(res.status).toBe(200)
    expect(res.body.data).toMatchObject({ dibuat: 5, sudahAda: 0, dilewati: [] })
    const data = prisma.pelaksanaan.createMany.mock.calls[0][0].data
    expect(data).toHaveLength(5)
    expect(data.every((b: { visibilitas: string }) => b.visibilitas === 'PUBLIK')).toBe(true) // kebaktian rutin memang untuk jemaat
    expect(data[0]).toMatchObject({ jadwalRutinId: 1, mulaiMenit: 390, selesaiMenit: 480, ruanganId: 1, nama: 'Ibadah Pagi' })
    expect(data[0].tanggal.toISOString()).toBe('2027-01-03T00:00:00.000Z')
    expect(prisma.$executeRaw).toHaveBeenCalled()
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('BUAT_JADWAL')
  })

  it('idempoten: yang sudah ada dihitung dan tidak dibuat ulang (termasuk yang dibatalkan)', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue(templat)
    prisma.pelaksanaan.findMany.mockResolvedValue([pelDb({ id: 1, tanggal: new Date('2027-01-03T00:00:00Z') }), pelDb({ id: 2, tanggal: new Date('2027-01-10T00:00:00Z'), status: 'DIBATALKAN' })])
    const res = await request(app).post('/api/jadwal/buat').set(as('ADMIN')).send({ dari: '2027-01-01', sampai: '2027-01-31' })
    expect(res.body.data).toMatchObject({ dibuat: 3, sudahAda: 2 })
  })

  it('bentrok dengan kegiatan manual dilewati dan dilaporkan; kegiatan dibatalkan tidak menghalangi', async () => {
    prisma.jadwalRutin.findMany.mockResolvedValue(templat)
    prisma.pelaksanaan.findMany.mockResolvedValue([
      pelDb({ id: 20, jadwalRutinId: null, tanggal: new Date('2027-01-10T00:00:00Z'), nama: 'Rapat Majelis', mulaiMenit: 420, selesaiMenit: 480 }),
      pelDb({ id: 21, jadwalRutinId: null, tanggal: new Date('2027-01-17T00:00:00Z'), nama: 'Batal', mulaiMenit: 420, selesaiMenit: 480, status: 'DIBATALKAN' }),
    ])
    const res = await request(app).post('/api/jadwal/buat').set(as('ADMIN')).send({ dari: '2027-01-01', sampai: '2027-01-31' })
    expect(res.body.data.dibuat).toBe(4)
    expect(res.body.data.dilewati).toEqual([{ tanggal: '2027-01-10', nama: 'Ibadah Pagi', alasan: 'Bentrok dengan Rapat Majelis (07:00-08:00)' }])
  })

  it.each([['terbalik', { dari: '2027-02-01', sampai: '2027-01-01' }], ['terlalu panjang', { dari: '2027-01-01', sampai: '2028-12-31' }], ['tanggal tidak ada', { dari: '2027-02-30', sampai: '2027-03-01' }]])('menolak rentang %s → 400', async (_n, body) => {
    expect((await request(app).post('/api/jadwal/buat').set(as('ADMIN')).send(body)).status).toBe(400)
    expect(prisma.pelaksanaan.createMany).not.toHaveBeenCalled()
  })
})

describe('pelaksanaan: menulis', () => {
  it('menambah kegiatan berjam: ditandai diubahManual, ruangan dikunci, audit tercatat', async () => {
    const res = await request(app).post('/api/jadwal').set(as('SEKRETARIAT')).send(badanPel)
    expect(res.status).toBe(201)
    const data = prisma.pelaksanaan.create.mock.calls[0][0].data
    expect(data).toMatchObject({ mulaiMenit: 1140, selesaiMenit: 1260, ruanganId: 1, tempatLain: null, status: 'TERKONFIRMASI', diubahManual: true })
    expect(prisma.$executeRaw).toHaveBeenCalled()
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('BUAT_PELAKSANAAN')
  })

  it('bentrok di ruangan dan jam yang sama → 409 menyebut kegiatan lawan; tidak menulis', async () => {
    prisma.pelaksanaan.findFirst.mockResolvedValue(pelDb({ nama: 'Ibadah Sore', mulaiMenit: 1020, selesaiMenit: 1110 }))
    const res = await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel, jamMulai: '17:30', jamSelesai: '19:00' })
    expect(res.status).toBe(409)
    expect(res.body.error).toContain('Ibadah Sore')
    expect(res.body.error).toContain('17:00-18:30')
    expect(prisma.pelaksanaan.create).not.toHaveBeenCalled()
    const w = prisma.pelaksanaan.findFirst.mock.calls[0][0].where
    expect(w).toMatchObject({ ruanganId: 1, status: { not: 'DIBATALKAN' }, mulaiMenit: { lt: 1140 }, selesaiMenit: { gt: 1050 } })
  })

  it('di luar gereja: tempatLain wajib, tanpa pemeriksaan bentrok ruang', async () => {
    const res = await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel, ruanganId: null, tempatLain: 'Wisma Retreat Puncak' })
    expect(res.status).toBe(201)
    expect(prisma.pelaksanaan.findFirst).not.toHaveBeenCalled()
    expect(prisma.pelaksanaan.create.mock.calls[0][0].data).toMatchObject({ ruanganId: null, tempatLain: 'Wisma Retreat Puncak' })
    expect((await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel, ruanganId: null })).status).toBe(400)
  })

  it('membatalkan kebaktian tidak diperiksa bentrok dan tetap tercatat sebagai diubah manual', async () => {
    const res = await request(app).put('/api/jadwal/7').set(as('SEKRETARIAT')).send({ nama: 'Ibadah Pagi', tanggal: '2027-01-03', jamMulai: '06:30', jamSelesai: '08:00', ruanganId: 1, status: 'DIBATALKAN', keterangan: 'Digabung' })
    expect(res.status).toBe(200)
    expect(prisma.pelaksanaan.findFirst).not.toHaveBeenCalled()
    expect(prisma.pelaksanaan.update.mock.calls[0][0].data).toMatchObject({ status: 'DIBATALKAN', diubahManual: true, keterangan: 'Digabung' })
  })

  it('kegiatan baru tanpa pilihan → Internal (tertutup secara bawaan); Publik hanya bila dipilih', async () => {
    await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel })
    expect(prisma.pelaksanaan.create.mock.calls[0][0].data.visibilitas).toBe('INTERNAL')
    await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel, visibilitas: 'PUBLIK' })
    expect(prisma.pelaksanaan.create.mock.calls[1][0].data.visibilitas).toBe('PUBLIK')
  })

  it('visibilitas: tidak dikirim saat mengubah → tidak ditimpa (kegiatan Internal tidak jadi Publik); dikirim → disimpan', async () => {
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel })
    expect(prisma.pelaksanaan.update.mock.calls[0][0].data).not.toHaveProperty('visibilitas')
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel, visibilitas: 'INTERNAL' })
    expect(prisma.pelaksanaan.update.mock.calls[1][0].data.visibilitas).toBe('INTERNAL')
    expect((await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel, visibilitas: 'RAHASIA' })).status).toBe(400)
  })

  it('mengubah jam: pemeriksaan bentrok mengecualikan dirinya sendiri', async () => {
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel })
    expect(prisma.pelaksanaan.findFirst.mock.calls[0][0].where.NOT).toEqual({ id: 7 })
  })

  it.each([
    ['jam selesai sebelum mulai', { jamMulai: '10:00', jamSelesai: '09:00' }], ['jam selesai sama dengan mulai', { jamMulai: '10:00', jamSelesai: '10:00' }],
    ['tanggal tidak ada', { tanggal: '2027-02-30' }], ['nama pendek', { nama: 'A' }], ['status tidak dikenal', { status: 'MUNGKIN' }], ['tanpa ruangan dan tempat', { ruanganId: null }],
  ])('menolak %s → 400', async (_n, ubah) => {
    expect((await request(app).post('/api/jadwal').set(as('ADMIN')).send({ ...badanPel, ...ubah })).status).toBe(400)
    expect(prisma.pelaksanaan.create).not.toHaveBeenCalled()
  })

  it('hapus: hanya kegiatan manual; kebaktian dari jadwal rutin ditolak 409', async () => {
    prisma.pelaksanaan.findUnique.mockResolvedValueOnce(pelDb({ jadwalRutinId: 1 }))
    expect((await request(app).delete('/api/jadwal/7').set(as('ADMIN'))).status).toBe(409)
    expect(prisma.pelaksanaan.delete).not.toHaveBeenCalled()
    prisma.pelaksanaan.findUnique.mockResolvedValueOnce(pelDb({ jadwalRutinId: null }))
    prisma.pelaksanaan.delete.mockResolvedValue({})
    expect((await request(app).delete('/api/jadwal/7').set(as('ADMIN'))).status).toBe(200)
    expect(prisma.logAudit.create.mock.calls.at(-1)![0].data.aksi).toBe('HAPUS_PELAKSANAAN')
    prisma.pelaksanaan.findUnique.mockResolvedValueOnce(null)
    expect((await request(app).delete('/api/jadwal/99').set(as('ADMIN'))).status).toBe(404)
  })
})

describe('pelayan firman dan siaran', () => {
  it('pelaksanaan memuat pelayan dan siaran (dari templat)', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([pelDb({ pelayan: 'Pdt. Contoh', jadwalRutin: { siaran: true } })])
    const res = await request(app).get('/api/jadwal?dari=2027-01-03&sampai=2027-01-09').set(as('ADMIN'))
    expect(res.body.data[0]).toMatchObject({ pelayan: 'Pdt. Contoh', siaran: true })
  })
  it('PUT tanpa kolom pelayan tidak menimpa pelayan; string kosong menghapusnya', async () => {
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send(badanPel)
    expect(prisma.pelaksanaan.update.mock.calls[0][0].data).not.toHaveProperty('pelayan')
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel, pelayan: '  ' })
    expect(prisma.pelaksanaan.update.mock.calls[1][0].data.pelayan).toBeNull()
    await request(app).put('/api/jadwal/7').set(as('ADMIN')).send({ ...badanPel, pelayan: ' Pdt. Contoh ' })
    expect(prisma.pelaksanaan.update.mock.calls[2][0].data.pelayan).toBe('Pdt. Contoh')
  })
  it('templat: siaran disimpan bila dikirim, dibiarkan bila tidak', async () => {
    await request(app).post('/api/jadwal/rutin').set(as('ADMIN')).send({ ...badanRutin, siaran: true })
    expect(prisma.jadwalRutin.create.mock.calls[0][0].data.siaran).toBe(true)
    await request(app).put('/api/jadwal/rutin/1').set(as('ADMIN')).send(badanRutin)
    expect(prisma.jadwalRutin.update.mock.calls[0][0].data).not.toHaveProperty('siaran')
  })
  describe('isi pelayan sepekan (PUT /api/jadwal/pelayan)', () => {
    beforeEach(() => { prisma.pelaksanaan.findMany.mockResolvedValue([{ id: 7 }, { id: 8 }]) })
    it('memperbarui hanya kolom pelayan dan mencatat audit', async () => {
      const res = await request(app).put('/api/jadwal/pelayan').set(as('SEKRETARIAT')).send({ isi: [{ id: 7, pelayan: 'Pdt. A' }, { id: 8, pelayan: '' }] })
      expect(res.status).toBe(200)
      expect(res.body.data.diubah).toBe(2)
      expect(prisma.pelaksanaan.update.mock.calls.map((c: any) => [c[0].where.id, c[0].data.pelayan])).toEqual([[7, 'Pdt. A'], [8, null]])
      expect(Object.keys(prisma.pelaksanaan.update.mock.calls[0][0].data).sort()).toEqual(['diubahOleh', 'pelayan'])
      expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('UBAH_PELAYAN')
    })
    it('menolak id ganda, id tak dikenal, daftar kosong, dan peran yang tidak berhak', async () => {
      expect((await request(app).put('/api/jadwal/pelayan').set(as('ADMIN')).send({ isi: [{ id: 7 }, { id: 7 }] })).status).toBe(400)
      prisma.pelaksanaan.findMany.mockResolvedValue([{ id: 7 }])
      expect((await request(app).put('/api/jadwal/pelayan').set(as('ADMIN')).send({ isi: [{ id: 7 }, { id: 99 }] })).status).toBe(404)
      expect((await request(app).put('/api/jadwal/pelayan').set(as('ADMIN')).send({ isi: [] })).status).toBe(400)
      expect((await request(app).put('/api/jadwal/pelayan').set(as('MAJELIS')).send({ isi: [{ id: 7 }] })).status).toBe(403)
      expect(prisma.pelaksanaan.update).not.toHaveBeenCalled()
    })
  })
})
