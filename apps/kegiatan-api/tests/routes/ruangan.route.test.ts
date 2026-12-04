import 'express-async-errors'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import { buatPrisma, masuk, pengguna, type PenggunaUji } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

beforeEach(() => {
  vi.clearAllMocks()
  prisma.logAudit.create.mockResolvedValue({})
  prisma.ruangan.findFirst.mockResolvedValue(null)
  prisma.ruangan.create.mockImplementation(async ({ data }: any) => ({ id: 9, ...data }))
  prisma.ruangan.update.mockImplementation(async ({ data }: any) => ({ id: 1, ...data }))
})

const BOLEH: PenggunaUji['peran'][] = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR']
const TIDAK: PenggunaUji['peran'][] = ['MAJELIS', 'KOORDINATOR_BIDANG', 'PENGURUS_UPK', 'LP4WG', 'MINISTERIUM']
const as = (peran: PenggunaUji['peran']) => masuk(prisma, pengguna(peran))

describe('ruangan: membaca', () => {
  it('pengelola melihat semua ruangan (termasuk nonaktif) dan bolehKelola=true', async () => {
    prisma.ruangan.findMany.mockResolvedValue([{ id: 1, nama: 'Ruang Ibadah' }])
    const res = await request(app).get('/api/ruangan').set(as('KEPALA_KANTOR'))
    expect(res.status).toBe(200)
    expect(res.body.meta.bolehKelola).toBe(true)
    expect(prisma.ruangan.findMany.mock.calls[0][0].where).toEqual({})
  })

  it('pengguna biasa hanya melihat ruangan aktif dan bolehKelola=false', async () => {
    prisma.ruangan.findMany.mockResolvedValue([])
    const res = await request(app).get('/api/ruangan').set(as('PENGURUS_UPK'))
    expect(res.status).toBe(200)
    expect(res.body.meta.bolehKelola).toBe(false)
    expect(prisma.ruangan.findMany.mock.calls[0][0].where).toEqual({ aktif: true })
  })

  it('tanpa login → 401', async () => {
    expect((await request(app).get('/api/ruangan')).status).toBe(401)
  })
})

describe('ruangan: menulis', () => {
  for (const peran of TIDAK) {
    it(`POST dan PUT oleh ${peran} → 403 dan tidak menulis`, async () => {
      const a = await request(app).post('/api/ruangan').set(as(peran)).send({ nama: 'Ruang Baru' })
      const b = await request(app).put('/api/ruangan/1').set(as(peran)).send({ nama: 'Ruang Baru' })
      expect([a.status, b.status]).toEqual([403, 403])
      expect(prisma.ruangan.create).not.toHaveBeenCalled()
      expect(prisma.ruangan.update).not.toHaveBeenCalled()
    })
  }

  for (const peran of BOLEH) {
    it(`${peran} dapat menambah ruangan hanya dengan nama, dan tercatat di audit`, async () => {
      const res = await request(app).post('/api/ruangan').set(as(peran)).send({ nama: '  Ruang Rapat  ' })
      expect(res.status).toBe(201)
      const data = prisma.ruangan.create.mock.calls[0][0].data
      expect(data).toMatchObject({ nama: 'Ruang Rapat', kode: null, luasM2: null, kapasitas: null, fasilitas: [], konfigurasi: [], aktif: true })
      expect(prisma.logAudit.create.mock.calls[0][0].data).toMatchObject({ aksi: 'BUAT_RUANGAN', entitas: 'ruangan' })
    })
  }

  it('menyimpan luas, kapasitas, fasilitas (tanpa duplikat), dan konfigurasi; string kosong menjadi null', async () => {
    const res = await request(app).put('/api/ruangan/1').set(as('SEKRETARIAT')).send({
      nama: 'Ruang Serba Guna', kode: '', luasM2: 150.5, kapasitas: 120,
      fasilitas: ['Proyektor', 'Sound system', 'Proyektor'],
      konfigurasi: [{ nama: 'Teater', kapasitas: 120, keterangan: 'Kursi berbaris' }, { nama: 'Meja bundar', kapasitas: '', keterangan: '' }],
    })
    expect(res.status).toBe(200)
    const data = prisma.ruangan.update.mock.calls[0][0].data
    expect(data).toMatchObject({ kode: null, luasM2: 150.5, kapasitas: 120, fasilitas: ['Proyektor', 'Sound system'] })
    expect(data.konfigurasi).toEqual([{ nama: 'Teater', kapasitas: 120, keterangan: 'Kursi berbaris' }, { nama: 'Meja bundar', kapasitas: null, keterangan: null }])
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('UBAH_RUANGAN')
  })

  it.each([
    ['nama terlalu pendek', { nama: 'A' }],
    ['kapasitas nol', { nama: 'Ruang X', kapasitas: 0 }],
    ['kapasitas pecahan', { nama: 'Ruang X', kapasitas: 10.5 }],
    ['luas negatif', { nama: 'Ruang X', luasM2: -3 }],
    ['konfigurasi tanpa nama', { nama: 'Ruang X', konfigurasi: [{ nama: '', kapasitas: 5 }] }],
  ])('menolak %s → 400', async (_k, body) => {
    const res = await request(app).post('/api/ruangan').set(as('ADMIN')).send(body)
    expect(res.status).toBe(400)
    expect(prisma.ruangan.create).not.toHaveBeenCalled()
  })

  it('nama yang sudah dipakai → 409 dengan pesan jelas', async () => {
    prisma.ruangan.findFirst.mockResolvedValue({ nama: 'Ruang Ibadah', kode: null })
    const res = await request(app).post('/api/ruangan').set(as('ADMIN')).send({ nama: 'Ruang Ibadah' })
    expect(res.status).toBe(409)
    expect(res.body.error?.message ?? res.body.message ?? JSON.stringify(res.body)).toContain('sudah ada')
    expect(prisma.ruangan.create).not.toHaveBeenCalled()
  })

  it('ubah: pemeriksaan nama unik mengecualikan ruangan itu sendiri', async () => {
    await request(app).put('/api/ruangan/3').set(as('ADMIN')).send({ nama: 'Ruang Ibadah' })
    expect(prisma.ruangan.findFirst.mock.calls[0][0].where.NOT).toEqual({ id: 3 })
  })

  it('menonaktifkan ruangan lewat aktif=false', async () => {
    await request(app).put('/api/ruangan/2').set(as('SEKRETARIAT')).send({ nama: 'Ruang Pra Remaja', aktif: false })
    expect(prisma.ruangan.update.mock.calls[0][0].data.aktif).toBe(false)
  })

  it('ID tidak valid → 400', async () => {
    expect((await request(app).put('/api/ruangan/abc').set(as('ADMIN')).send({ nama: 'Ruang X' })).status).toBe(400)
  })
})
