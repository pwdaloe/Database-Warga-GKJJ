import 'express-async-errors'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import { buatPrisma, masuk, pengguna, type PenggunaUji } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

const kat = { id: 1, kode: 'gerejawi', label: 'Tahun Gerejawi' }
const sub = { id: 2, kode: 'masa-paskah', label: 'Masa Raya Paskah' }
const warna = { id: 3, kode: 'ungu', label: 'Ungu', hex: '#6B3FA0' }
const baris = (o: object = {}) => ({ id: 7, kode: 'EVT-2027-010', tanggalMulai: new Date('2027-02-14T00:00:00Z'), tanggalSelesai: new Date('2027-02-14T00:00:00Z'), nama: 'Minggu Prapaskah I', keterangan: null, statusTanggal: 'TERKONFIRMASI', sumber: 'DOKUMEN', kategori: kat, subkategori: sub, warna, ...o })

beforeEach(() => {
  vi.clearAllMocks()
  prisma.logAudit.create.mockResolvedValue({})
  prisma.kategoriKalender.findUnique.mockResolvedValue(kat)
  prisma.subkategoriKalender.findUnique.mockResolvedValue(sub)
  prisma.warnaLiturgi.findUnique.mockResolvedValue(warna)
  prisma.penandaKalender.findMany.mockResolvedValue([baris()])
  prisma.temaBulan.findMany.mockResolvedValue([])
  prisma.penandaKalender.create.mockImplementation(async ({ data }: any) => baris({ ...data, id: 9 }))
  prisma.penandaKalender.update.mockImplementation(async ({ data }: any) => baris({ ...data }))
  prisma.penandaKalender.delete.mockResolvedValue(baris())
  prisma.temaBulan.create.mockImplementation(async ({ data }: any) => ({ id: 4, ...data }))
  prisma.temaBulan.update.mockImplementation(async ({ data }: any) => ({ id: 4, ...data }))
  prisma.temaBulan.delete.mockResolvedValue({ id: 4, nama: 'Bulan Keluarga' })
})

const BOLEH: PenggunaUji['peran'][] = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR']
const TIDAK: PenggunaUji['peran'][] = ['MAJELIS', 'KOORDINATOR_BIDANG', 'PENGURUS_UPK', 'LP4WG', 'MINISTERIUM']
const as = (p: PenggunaUji['peran']) => masuk(prisma, pengguna(p))
const badanPenanda = { nama: 'HUT Sinode', mulai: '2027-02-17', kategoriId: 1, subkategoriId: 2 }

describe('kalender: membaca', () => {
  it('mengembalikan penanda dengan tanggal teks YYYY-MM-DD (tanpa jam) dan rujukan terurai', async () => {
    const res = await request(app).get('/api/kalender?dari=2027-02-01&sampai=2027-02-28').set(as('PENGURUS_UPK'))
    expect(res.status).toBe(200)
    expect(res.body.data.penanda[0]).toMatchObject({ kode: 'EVT-2027-010', mulai: '2027-02-14', selesai: '2027-02-14', kategori: { kode: 'gerejawi' }, warna: { hex: '#6B3FA0' } })
    expect(res.body.meta.bolehKelola).toBe(false)
  })

  it('mencari yang beririsan dengan rentang, dan tema untuk bulan-bulan dalam rentang', async () => {
    await request(app).get('/api/kalender?dari=2027-12-20&sampai=2028-01-10').set(as('SEKRETARIAT'))
    const w = prisma.penandaKalender.findMany.mock.calls[0][0].where
    expect(w.tanggalMulai.lte.toISOString()).toBe('2028-01-10T00:00:00.000Z')
    expect(w.tanggalSelesai.gte.toISOString()).toBe('2027-12-20T00:00:00.000Z')
    expect(prisma.temaBulan.findMany.mock.calls[0][0].where.OR).toEqual([{ tahun: 2027, bulan: 12 }, { tahun: 2028, bulan: 1 }])
  })

  it.each([
    ['tanpa parameter', ''],
    ['tanggal tidak ada', '?dari=2027-02-30&sampai=2027-03-05'],
    ['terbalik', '?dari=2027-03-05&sampai=2027-03-01'],
    ['terlalu panjang', '?dari=2027-01-01&sampai=2028-12-31'],
  ])('menolak rentang %s → 400', async (_n, qs) => {
    expect((await request(app).get(`/api/kalender${qs}`).set(as('ADMIN'))).status).toBe(400)
  })

  it('tanpa login → 401; referensi: pengelola melihat semua, pengguna biasa hanya yang aktif', async () => {
    expect((await request(app).get('/api/kalender?dari=2027-01-01&sampai=2027-01-31')).status).toBe(401)
    prisma.kategoriKalender.findMany.mockResolvedValue([kat]); prisma.subkategoriKalender.findMany.mockResolvedValue([sub]); prisma.warnaLiturgi.findMany.mockResolvedValue([warna])
    await request(app).get('/api/kalender/referensi').set(as('PENGURUS_UPK'))
    expect(prisma.kategoriKalender.findMany.mock.calls[0][0].where).toEqual({ aktif: true })
    await request(app).get('/api/kalender/referensi').set(as('KEPALA_KANTOR'))
    expect(prisma.kategoriKalender.findMany.mock.calls[1][0].where).toEqual({})
  })
})

describe('kalender: menulis', () => {
  const tulis: Array<[string, string, object?]> = [
    ['post', '/api/kalender/penanda', badanPenanda], ['put', '/api/kalender/penanda/1', badanPenanda], ['delete', '/api/kalender/penanda/1'],
    ['post', '/api/kalender/tema', { nama: 'Bulan Keluarga', tahun: 2027, bulan: 10, kategoriId: 1 }], ['put', '/api/kalender/tema/1', { nama: 'Bulan Keluarga', tahun: 2027, bulan: 10, kategoriId: 1 }], ['delete', '/api/kalender/tema/1'],
  ]
  for (const [method, path, body] of tulis) {
    for (const peran of TIDAK) {
      it(`${method.toUpperCase()} ${path} oleh ${peran} → 403 dan tidak menulis`, async () => {
        const res = await (request(app) as any)[method](path).set(as(peran)).send(body)
        expect(res.status).toBe(403)
        for (const m of [prisma.penandaKalender, prisma.temaBulan]) for (const f of ['create', 'update', 'delete']) expect(m[f]).not.toHaveBeenCalled()
        expect(prisma.logAudit.create).not.toHaveBeenCalled()
      })
    }
  }

  for (const peran of BOLEH) {
    it(`${peran} menambah penanda: kode MAN-…, sumber MANUAL, selesai default = mulai, audit tercatat`, async () => {
      const res = await request(app).post('/api/kalender/penanda').set(as(peran)).send(badanPenanda)
      expect(res.status).toBe(201)
      const data = prisma.penandaKalender.create.mock.calls[0][0].data
      expect(data.kode).toMatch(/^MAN-/)
      expect(data).toMatchObject({ sumber: 'MANUAL', warnaId: null, statusTanggal: 'TERKONFIRMASI' })
      expect(data.tanggalMulai.toISOString()).toBe('2027-02-17T00:00:00.000Z')
      expect(data.tanggalSelesai.toISOString()).toBe('2027-02-17T00:00:00.000Z')
      expect(prisma.logAudit.create.mock.calls[0][0].data).toMatchObject({ aksi: 'BUAT_PENANDA', entitas: 'penanda_kalender' })
    })
  }

  it('mengubah penanda (rentang, warna, tentatif) dan mencatat pengubah', async () => {
    const res = await request(app).put('/api/kalender/penanda/7').set(as('SEKRETARIAT')).send({ ...badanPenanda, mulai: '2027-05-07', selesai: '2027-05-15', warnaId: 3, statusTanggal: 'TENTATIF', keterangan: '' })
    expect(res.status).toBe(200)
    expect(prisma.penandaKalender.update.mock.calls[0][0].data).toMatchObject({ warnaId: 3, statusTanggal: 'TENTATIF', keterangan: null, diubahOleh: expect.any(Number) })
  })

  it.each([
    ['nama pendek', { ...badanPenanda, nama: 'A' }],
    ['tanggal tidak ada', { ...badanPenanda, mulai: '2027-02-30' }],
    ['format salah', { ...badanPenanda, mulai: '17/02/2027' }],
    ['selesai sebelum mulai', { ...badanPenanda, mulai: '2027-02-17', selesai: '2027-02-10' }],
    ['status tidak dikenal', { ...badanPenanda, statusTanggal: 'MUNGKIN' }],
  ])('menolak penanda: %s → 400', async (_n, body) => {
    const res = await request(app).post('/api/kalender/penanda').set(as('ADMIN')).send(body)
    expect(res.status).toBe(400)
    expect(prisma.penandaKalender.create).not.toHaveBeenCalled()
  })

  it('kategori, subkategori, atau warna yang tidak ada → 400 (bukan 500)', async () => {
    prisma.kategoriKalender.findUnique.mockResolvedValueOnce(null)
    expect((await request(app).post('/api/kalender/penanda').set(as('ADMIN')).send(badanPenanda)).status).toBe(400)
    prisma.warnaLiturgi.findUnique.mockResolvedValueOnce(null)
    expect((await request(app).post('/api/kalender/penanda').set(as('ADMIN')).send({ ...badanPenanda, warnaId: 99 })).status).toBe(400)
    expect(prisma.penandaKalender.create).not.toHaveBeenCalled()
  })

  it('tema bulan: tambah, bulan di luar 1-12 ditolak, hapus tercatat', async () => {
    expect((await request(app).post('/api/kalender/tema').set(as('KEPALA_KANTOR')).send({ nama: 'Bulan Keluarga', tahun: 2027, bulan: 10, kategoriId: 1 })).status).toBe(201)
    expect(prisma.temaBulan.create.mock.calls[0][0].data.kode).toMatch(/^BLN-/)
    expect((await request(app).post('/api/kalender/tema').set(as('ADMIN')).send({ nama: 'Tema', tahun: 2027, bulan: 13, kategoriId: 1 })).status).toBe(400)
    expect((await request(app).delete('/api/kalender/tema/4').set(as('ADMIN'))).status).toBe(200)
    expect(prisma.logAudit.create.mock.calls.at(-1)![0].data.aksi).toBe('HAPUS_TEMA_BULAN')
  })

  it('ID tidak valid → 400', async () => {
    expect((await request(app).delete('/api/kalender/penanda/abc').set(as('ADMIN'))).status).toBe(400)
  })
})

describe('kalender: visibilitas penanda', () => {
  it('penanda baru tanpa pilihan → Internal (tertutup secara bawaan); Publik hanya bila dipilih', async () => {
    await request(app).post('/api/kalender/penanda').set(as('SEKRETARIAT')).send(badanPenanda)
    expect(prisma.penandaKalender.create.mock.calls[0][0].data.visibilitas).toBe('INTERNAL')
    await request(app).post('/api/kalender/penanda').set(as('SEKRETARIAT')).send({ ...badanPenanda, visibilitas: 'PUBLIK' })
    expect(prisma.penandaKalender.create.mock.calls[1][0].data.visibilitas).toBe('PUBLIK')
  })

  it('tidak dikirim saat mengubah → tidak ditimpa; dikirim → disimpan; nilai asing → 400', async () => {
    await request(app).put('/api/kalender/penanda/7').set(as('SEKRETARIAT')).send(badanPenanda)
    expect(prisma.penandaKalender.update.mock.calls[0][0].data).not.toHaveProperty('visibilitas')
    await request(app).put('/api/kalender/penanda/7').set(as('SEKRETARIAT')).send({ ...badanPenanda, visibilitas: 'INTERNAL' })
    expect(prisma.penandaKalender.update.mock.calls[1][0].data.visibilitas).toBe('INTERNAL')
    expect((await request(app).post('/api/kalender/penanda').set(as('SEKRETARIAT')).send({ ...badanPenanda, visibilitas: 'RAHASIA' })).status).toBe(400)
  })
})
