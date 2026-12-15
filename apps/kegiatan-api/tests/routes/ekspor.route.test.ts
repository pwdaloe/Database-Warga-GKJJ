import 'express-async-errors'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import ExcelJS from 'exceljs'
import { buatPrisma, masuk, pengguna, programDb, tahunDb } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

beforeEach(() => {
  vi.clearAllMocks()
  prisma.logAudit.create.mockResolvedValue({})
  prisma.tahunAnggaran.findFirst.mockResolvedValue(tahunDb())
  prisma.tahunAnggaran.findUnique.mockResolvedValue(tahunDb())
  prisma.bidang.findMany.mockResolvedValue([{ id: 1, kode: 'B1', nama: 'Bidang 1', urutan: 1 }])
  prisma.unit.findMany.mockResolvedValue([{ id: 5, kode: 'U5', nama: 'Unit 5', singkatan: null, jenis: 'UPK', bidangId: 1, urutan: 1 }])
  prisma.paguUnit.findMany.mockResolvedValue([{ unitId: 5, nilai: 10_000_000n }])
  prisma.paguBidang.findMany.mockResolvedValue([{ bidangId: 1, nilai: 12_000_000n }])
  prisma.acuanStrategis.findMany.mockResolvedValue([{ id: 100, kode: 'V1', nama: 'Visi satu', jenis: 'VISI' }])
  // Ekspor memanggil findMany dengan `include` (rincian); dashboard tanpa `include` (ringkas).
  prisma.programKerja.findMany.mockImplementation(async (a: { include?: unknown }) =>
    a.include ? [programDb({ status: 'DIAJUKAN' })] : [{ id: 10, unitId: 5, status: 'DIAJUKAN', rab: [{ jumlah: 1_000_000n }], sumberDana: [{ jenis: 'GEREJA', nilai: 1_000_000n }], acuan: [] }])
})

const unduh = (url: string, h: { Authorization: string }) =>
  request(app).get(url).set(h).buffer(true).parse((res, cb) => {
    const potong: Buffer[] = []
    res.on('data', (c: Buffer) => potong.push(c))
    res.on('end', () => cb(null, Buffer.concat(potong)))
  })

const bacaBerkas = async (buf: Buffer) => {
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(buf as unknown as ArrayBuffer)
  return wb
}

describe('GET /api/program/ekspor', () => {
  it('admin: mengunduh .xlsx lima sheet dengan isi kegiatan, tercatat di audit', async () => {
    const res = await unduh('/api/program/ekspor', masuk(prisma, pengguna('ADMIN')))
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain(MIME)
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="kegiatan-2027-\d{8}\.xlsx"/)
    expect(res.headers['cache-control']).toBe('no-store')

    const wb = await bacaBerkas(res.body as Buffer)
    expect(wb.worksheets.map((w) => w.name)).toEqual(['Kegiatan', 'RAB', 'Jadwal', 'Indikator', 'Ringkasan unit'])
    const k = wb.getWorksheet('Kegiatan')!
    expect(k.rowCount).toBe(2) // kepala + 1 kegiatan
    expect(k.getRow(2).getCell(4).value).toBe('Program Uji')
    expect(wb.getWorksheet('RAB')!.rowCount).toBe(2)
    expect(wb.getWorksheet('Ringkasan unit')!.rowCount).toBe(2)

    expect(prisma.logAudit.create.mock.calls[0]![0].data).toMatchObject({ aksi: 'EKSPOR', entitas: 'program' })
  })

  it('pengurus UPK: kueri dipaksa ke unitnya; ringkasan hanya unitnya', async () => {
    const res = await unduh('/api/program/ekspor', masuk(prisma, pengguna('PENGURUS_UPK')))
    expect(res.status).toBe(200)
    const kueriRinci = prisma.programKerja.findMany.mock.calls.find((c) => c[0].include)![0]
    expect(kueriRinci.where.unitId).toBe(5)
    expect(prisma.unit.findMany.mock.calls[0]![0].where).toEqual({ aktif: true, id: 5 })
  })

  it('pengurus UPK meminta unit lain → 403 dan program tidak dibaca', async () => {
    const res = await request(app).get('/api/program/ekspor?unitId=6').set(masuk(prisma, pengguna('PENGURUS_UPK')))
    expect(res.status).toBe(403)
    expect(prisma.programKerja.findMany).not.toHaveBeenCalled()
  })

  it('pengurus tanpa unit → 403 (fail-closed)', async () => {
    const res = await request(app).get('/api/program/ekspor').set(masuk(prisma, pengguna('PENGURUS_UPK', { unitId: null })))
    expect(res.status).toBe(403)
    expect(prisma.programKerja.findMany).not.toHaveBeenCalled()
  })

  it('koordinator bidang: dibatasi ke bidangnya', async () => {
    await unduh('/api/program/ekspor', masuk(prisma, pengguna('KOORDINATOR_BIDANG')))
    const kueriRinci = prisma.programKerja.findMany.mock.calls.find((c) => c[0].include)![0]
    expect(kueriRinci.where.unit).toEqual({ bidangId: 1 })
  })

  it('filter status dan unit diteruskan; tanpa token → 401', async () => {
    await unduh('/api/program/ekspor?status=DRAFT&unitId=5', masuk(prisma, pengguna('ADMIN')))
    const kueriRinci = prisma.programKerja.findMany.mock.calls.find((c) => c[0].include)![0]
    expect(kueriRinci.where).toMatchObject({ status: 'DRAFT', unitId: 5, tahunId: 1 })
    expect((await request(app).get('/api/program/ekspor')).status).toBe(401)
  })

  it('rute /ekspor tidak dibaca sebagai ID kegiatan', async () => {
    await unduh('/api/program/ekspor', masuk(prisma, pengguna('ADMIN')))
    expect(prisma.programKerja.findUnique).not.toHaveBeenCalled()
  })
})
