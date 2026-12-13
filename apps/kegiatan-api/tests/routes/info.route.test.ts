import 'express-async-errors'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import { buatPrisma, masuk, pengguna, type PenggunaUji } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

const as = (peran: PenggunaUji['peran']) => masuk(prisma, pengguna(peran))
const BOLEH: PenggunaUji['peran'][] = ['ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR']
const TIDAK: PenggunaUji['peran'][] = ['MAJELIS', 'KOORDINATOR_BIDANG', 'PENGURUS_UPK', 'LP4WG', 'MINISTERIUM']
const badan = (o: object = {}) => ({ judul: 'Pelayanan Kantor', isi: '## Jam\n- Selasa 09.00 – 17.00', urutan: 2, terbit: true, ...o })
const baris = (o: object = {}) => ({ id: 3, slug: 'pelayanan-kantor', judul: 'Pelayanan Kantor', isi: 'isi', urutan: 2, terbit: true, updatedAt: new Date('2027-01-01T00:00:00Z'), ...o })

beforeEach(() => {
  vi.clearAllMocks()
  prisma.logAudit.create.mockResolvedValue({})
  prisma.halamanInfo.findMany.mockResolvedValue([baris()])
  prisma.halamanInfo.findFirst.mockResolvedValue(null)
  prisma.halamanInfo.findUnique.mockResolvedValue({ id: 3, slug: 'pelayanan-kantor', judul: 'Pelayanan Kantor' })
  prisma.halamanInfo.create.mockImplementation(async ({ data }: any) => baris({ ...data, id: 9 }))
  prisma.halamanInfo.update.mockImplementation(async ({ data }: any) => baris({ ...data }))
})

describe('info: akses', () => {
  it.each(BOLEH)('%s boleh mengelola', async (peran) => {
    expect((await request(app).get('/api/info').set(as(peran))).status).toBe(200)
  })
  it.each(TIDAK)('%s ditolak (403)', async (peran) => {
    expect((await request(app).get('/api/info').set(as(peran))).status).toBe(403)
    expect((await request(app).post('/api/info').set(as(peran)).send(badan())).status).toBe(403)
    expect((await request(app).delete('/api/info/3').set(as(peran))).status).toBe(403)
    expect((await request(app).put('/api/info/pengaturan').set(as(peran)).send({})).status).toBe(403)
  })
  it('tanpa login → 401', async () => {
    expect((await request(app).get('/api/info')).status).toBe(401)
  })
})

describe('info: halaman', () => {
  it('membuat halaman; alamat dibuat dari judul, bawaan disembunyikan, audit dicatat', async () => {
    const res = await request(app).post('/api/info').set(as('SEKRETARIAT')).send(badan({ terbit: undefined }))
    expect(res.status).toBe(201)
    const data = prisma.halamanInfo.create.mock.calls[0][0].data
    expect(data.slug).toBe('pelayanan-kantor')
    expect(data.terbit).toBe(false)
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('BUAT_HALAMAN_INFO')
  })
  it('alamat sudah dipakai → 409 yang jelas', async () => {
    prisma.halamanInfo.findFirst.mockResolvedValue({ id: 1 })
    const res = await request(app).post('/api/info').set(as('ADMIN')).send(badan())
    expect(res.status).toBe(409)
    expect(res.body.error).toContain('pelayanan-kantor')
    expect(prisma.halamanInfo.create).not.toHaveBeenCalled()
  })
  it('judul tanpa huruf/angka dan tanpa alamat manual → 400; alamat manual tidak sah → 400', async () => {
    expect((await request(app).post('/api/info').set(as('ADMIN')).send(badan({ judul: '!!!' }))).status).toBe(400)
    expect((await request(app).post('/api/info').set(as('ADMIN')).send(badan({ slug: 'Tidak Sah_' }))).status).toBe(400)
    expect(prisma.halamanInfo.create).not.toHaveBeenCalled()
  })
  it('memvalidasi judul dan isi', async () => {
    for (const o of [{ judul: 'ab' }, { isi: 'pendek' }, { isi: 'x'.repeat(20_001) }, { urutan: 1000 }]) {
      expect((await request(app).post('/api/info').set(as('ADMIN')).send(badan(o))).status).toBe(400)
    }
  })
  it('mengubah judul mempertahankan alamat lama (tautan yang sudah dibagikan tidak putus)', async () => {
    const res = await request(app).put('/api/info/3').set(as('ADMIN')).send(badan({ judul: 'Judul yang Diperbaiki' }))
    expect(res.status).toBe(200)
    expect(prisma.halamanInfo.update.mock.calls[0][0].data.slug).toBe('pelayanan-kantor')
  })
  it('404 untuk halaman yang tidak ada; ID bukan angka → 400', async () => {
    prisma.halamanInfo.findUnique.mockResolvedValue(null)
    expect((await request(app).put('/api/info/9').set(as('ADMIN')).send(badan())).status).toBe(404)
    expect((await request(app).delete('/api/info/9').set(as('ADMIN'))).status).toBe(404)
    expect((await request(app).delete('/api/info/abc').set(as('ADMIN'))).status).toBe(400)
  })
  it('hapus mencatat audit', async () => {
    const res = await request(app).delete('/api/info/3').set(as('ADMIN'))
    expect(res.status).toBe(200)
    expect(prisma.halamanInfo.delete).toHaveBeenCalledWith({ where: { id: 3 } })
    expect(prisma.logAudit.create.mock.calls[0][0].data.aksi).toBe('HAPUS_HALAMAN_INFO')
  })
})

describe('info: pengaturan portal', () => {
  it('menyimpan tautan https dan alamat', async () => {
    const res = await request(app).put('/api/info/pengaturan').set(as('ADMIN')).send({ siaranUrl: 'https://www.youtube.com/@gkjjakarta/live', alamat: 'Jl. Contoh No. 1', mapsUrl: '' })
    expect(res.status).toBe(200)
    expect(prisma.pengaturan.upsert.mock.calls.map((c: any) => c[0].where.kunci).sort()).toEqual(['portal_alamat', 'portal_maps_url', 'portal_siaran_url'])
  })
  it('menolak tautan selain https (javascript:, http:)', async () => {
    for (const siaranUrl of ['javascript:alert(1)', 'http://youtube.com/live', 'youtube.com']) {
      expect((await request(app).put('/api/info/pengaturan').set(as('ADMIN')).send({ siaranUrl })).status).toBe(400)
    }
    expect(prisma.pengaturan.upsert).not.toHaveBeenCalled()
  })
})

describe('galat badan permintaan', () => {
  it('badan lebih dari 1 MB → 413, JSON rusak → 400 (bukan 500)', async () => {
    const besar = await request(app).post('/api/info').set(as('ADMIN')).send({ isi: 'x'.repeat(2 * 1024 * 1024) })
    expect(besar.status).toBe(413)
    const rusak = await request(app).post('/api/info').set(as('ADMIN')).set('Content-Type', 'application/json').send('{"judul": ')
    expect(rusak.status).toBe(400)
  })
})
