import 'express-async-errors'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import request from 'supertest'
import { buatPrisma } from '../helpers/harness.js'

const prisma = buatPrisma()
vi.mock('../../src/utils/prisma.js', () => ({ prisma }))
const { default: app } = await import('../../src/app.js')

// Baris basis data sengaja memuat kolom internal; keluaran publik tidak boleh membawanya.
const jadwal = (o: object = {}) => ({
  id: 11, jadwalRutinId: 1, tanggal: new Date('2027-02-14T00:00:00Z'), mulaiMenit: 390, selesaiMenit: 480, nama: 'Ibadah Pagi', ruanganId: 1, tempatLain: null, unitId: null,
  status: 'TERKONFIRMASI', diubahManual: true, keterangan: 'CATATAN INTERNAL', dibuatOleh: 9, diubahOleh: 9, visibilitas: 'PUBLIK', createdAt: new Date(), updatedAt: new Date(),
  pelayan: 'Pdt. Contoh, S.Th.', ruangan: { nama: 'Ruang Ibadah' }, unit: null, jadwalRutin: { jenis: 'IBADAH_UMUM', siaran: true }, ...o,
})
const penanda = (o: object = {}) => ({
  id: 7, kode: 'EVT-2027-010', tanggalMulai: new Date('2027-02-14T00:00:00Z'), tanggalSelesai: new Date('2027-02-14T00:00:00Z'), nama: 'Minggu Prapaskah I', keterangan: 'CATATAN INTERNAL',
  statusTanggal: 'TENTATIF', sumber: 'DOKUMEN', dibuatOleh: 9, visibilitas: 'PUBLIK', kategori: { kode: 'gerejawi', label: 'Tahun Gerejawi' }, warna: { kode: 'ungu', label: 'Ungu', hex: '#6B3FA0' }, ...o,
})

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-02-10T03:00:00Z')) // Rabu 10.00 WIB
  prisma.pelaksanaan.findMany.mockResolvedValue([jadwal()])
  prisma.penandaKalender.findMany.mockResolvedValue([penanda()])
  prisma.temaBulan.findMany.mockResolvedValue([{ tahun: 2027, bulan: 2, nama: 'Bulan Keluarga', tanggalBelumPasti: false }])
})
afterEach(() => vi.useRealTimers())

const SEMUA = ['/api/publik/beranda', '/api/publik/jadwal?dari=2027-02-01&sampai=2027-02-28', '/api/publik/kalender?dari=2027-02-01&sampai=2027-02-28', '/api/publik/kalender.ics?dari=2027-02-01&sampai=2027-02-28']

describe('publik: akses', () => {
  it.each(SEMUA)('%s dapat dibaca tanpa token', async (url) => {
    const res = await request(app).get(url)
    expect(res.status).toBe(200)
    expect(prisma.pengguna.findUnique).not.toHaveBeenCalled()
  })
  it.each(SEMUA)('%s hanya meminta data berstatus Publik dan diberi cache singkat', async (url) => {
    const res = await request(app).get(url)
    expect(res.headers['cache-control']).toContain('max-age=60')
    const dipanggil = [...prisma.pelaksanaan.findMany.mock.calls, ...prisma.penandaKalender.findMany.mock.calls]
    expect(dipanggil.length).toBeGreaterThan(0)
    for (const [arg] of dipanggil) expect(arg.where.visibilitas).toBe('PUBLIK')
  })
  it('hanya GET: metode tulis ditolak (tidak ada route)', async () => {
    for (const m of ['post', 'put', 'delete'] as const) {
      const r = await request(app)[m]('/api/publik/jadwal').send({})
      expect([401, 404]).toContain(r.status)
    }
  })
  it('route internal tetap menuntut login', async () => {
    expect((await request(app).get('/api/jadwal?dari=2027-02-01&sampai=2027-02-28')).status).toBe(401)
    expect((await request(app).get('/api/kalender?dari=2027-02-01&sampai=2027-02-28')).status).toBe(401)
  })
})

describe('publik: daftar putih field', () => {
  it('jadwal hanya membawa bidang yang diizinkan', async () => {
    const res = await request(app).get('/api/publik/jadwal?dari=2027-02-01&sampai=2027-02-28')
    expect(Object.keys(res.body.data[0]).sort()).toEqual(['id', 'jamMulai', 'jamSelesai', 'jenis', 'nama', 'pelayan', 'siaran', 'status', 'tanggal', 'tempat', 'unit'])
    expect(res.body.data[0]).toMatchObject({ tanggal: '2027-02-14', jamMulai: '06:30', jamSelesai: '08:00', tempat: 'Ruang Ibadah', jenis: 'IBADAH_UMUM' })
    expect(JSON.stringify(res.body)).not.toContain('CATATAN INTERNAL')
  })
  it('kalender hanya membawa bidang yang diizinkan dan menandai tentatif', async () => {
    const res = await request(app).get('/api/publik/kalender?dari=2027-02-01&sampai=2027-02-28')
    expect(Object.keys(res.body.data.penanda[0]).sort()).toEqual(['id', 'kategori', 'mulai', 'nama', 'selesai', 'tentatif', 'warna'])
    expect(res.body.data.penanda[0].tentatif).toBe(true)
    expect(Object.keys(res.body.data.tema[0]).sort()).toEqual(['bulan', 'nama', 'tahun', 'tanggalBelumPasti'])
    const teks = JSON.stringify(res.body)
    for (const terlarang of ['CATATAN INTERNAL', 'EVT-2027-010', 'dibuatOleh', 'sumber']) expect(teks).not.toContain(terlarang)
  })
  it('kegiatan dibatalkan tetap tampil dengan status DIBATALKAN (tidak dihapus diam-diam)', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([jadwal({ status: 'DIBATALKAN' })])
    const res = await request(app).get('/api/publik/jadwal?dari=2027-02-01&sampai=2027-02-28')
    expect(res.body.data[0].status).toBe('DIBATALKAN')
  })
  it('kegiatan di luar gereja memakai tempatLain', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([jadwal({ ruangan: null, tempatLain: 'Gedung Serbaguna', jadwalRutin: null })])
    const res = await request(app).get('/api/publik/jadwal?dari=2027-02-01&sampai=2027-02-28')
    expect(res.body.data[0]).toMatchObject({ tempat: 'Gedung Serbaguna', jenis: 'KEGIATAN' })
  })
})

describe('publik: validasi rentang', () => {
  it.each(['', '?dari=2027-02-30&sampai=2027-03-05', '?dari=2027-03-05&sampai=2027-03-01', '?dari=2027-01-01&sampai=2028-12-31'])('jadwal dan kalender menolak "%s" → 400', async (qs) => {
    expect((await request(app).get(`/api/publik/jadwal${qs}`)).status).toBe(400)
    expect((await request(app).get(`/api/publik/kalender${qs}`)).status).toBe(400)
  })
})

describe('publik: beranda', () => {
  it('Rabu menunjuk Minggu 14 Feb, memuat ibadahnya dan penanda hari itu', async () => {
    const res = await request(app).get('/api/publik/beranda')
    expect(res.body.data.hariIni).toBe('2027-02-10')
    expect(res.body.data.ibadahBerikut.tanggal).toBe('2027-02-14')
    expect(res.body.data.ibadahBerikut.ibadah).toHaveLength(1)
    expect(res.body.data.ibadahBerikut.penanda[0].nama).toBe('Minggu Prapaskah I')
    expect(res.body.data.kegiatan).toEqual([])
  })
  it('kegiatan non-rutin muncul di "kegiatan"; kebaktian rutin tidak', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([jadwal(), jadwal({ id: 12, jadwalRutinId: null, jadwalRutin: null, nama: 'Katekisasi', tanggal: new Date('2027-02-13T00:00:00Z') })])
    const res = await request(app).get('/api/publik/beranda')
    expect(res.body.data.kegiatan.map((k: { nama: string }) => k.nama)).toEqual(['Katekisasi'])
  })
  it('tanpa jadwal sama sekali → ibadahBerikut null, bukan error', async () => {
    prisma.pelaksanaan.findMany.mockResolvedValue([])
    prisma.penandaKalender.findMany.mockResolvedValue([])
    const res = await request(app).get('/api/publik/beranda')
    expect(res.status).toBe(200)
    expect(res.body.data.ibadahBerikut).toBeNull()
  })
  it('memakai tanggal WIB: 23.30 UTC Sabtu sudah Minggu di WIB', async () => {
    vi.setSystemTime(new Date('2027-02-13T23:30:00Z'))
    const res = await request(app).get('/api/publik/beranda')
    expect(res.body.data.hariIni).toBe('2027-02-14')
  })
})

describe('publik: ICS', () => {
  it('berisi acara berjam (UTC) dan seharian, bertipe text/calendar', async () => {
    const res = await request(app).get('/api/publik/kalender.ics?dari=2027-02-01&sampai=2027-02-28')
    expect(res.headers['content-type']).toContain('text/calendar')
    expect(res.text).toContain('DTSTART:20270213T233000Z')
    expect(res.text).toContain('DTSTART;VALUE=DATE:20270214')
    expect(res.text).toContain('STATUS:TENTATIVE')
    expect(res.text).not.toContain('CATATAN INTERNAL')
  })
})

describe('publik: informasi portal dan halaman info', () => {
  const halaman = (o: object = {}) => ({ slug: 'pelayanan-kantor', judul: 'Pelayanan Kantor', isi: '## Jam\n- Selasa 09.00', terbit: true, dibuatOleh: 9, diubahOleh: 9, updatedAt: new Date('2027-01-05T10:00:00Z'), ...o })
  beforeEach(() => {
    prisma.halamanInfo.findMany.mockResolvedValue([halaman({ isi: 'RAHASIA-TIDAK-BOLEH-DI-DAFTAR' })])
    prisma.halamanInfo.findFirst.mockResolvedValue(halaman())
    prisma.pengaturan.findMany.mockResolvedValue([
      { kunci: 'portal_siaran_url', nilai: 'https://www.youtube.com/@gkjjakarta/live' },
      { kunci: 'portal_alamat', nilai: 'Jl. Contoh No. 1' },
      { kunci: 'portal_maps_url', nilai: 'javascript:alert(1)' },
    ])
  })

  it('info: tanpa token; tautan https lolos, tautan berbahaya dibuang; daftar halaman hanya judul dan alamat', async () => {
    const res = await request(app).get('/api/publik/info')
    expect(res.status).toBe(200)
    expect(prisma.pengguna.findUnique).not.toHaveBeenCalled()
    expect(res.body.data.siaranUrl).toBe('https://www.youtube.com/@gkjjakarta/live')
    expect(res.body.data.mapsUrl).toBeNull()
    expect(res.body.data.alamat).toBe('Jl. Contoh No. 1')
    expect(res.body.data.halaman).toEqual([{ slug: 'pelayanan-kantor', judul: 'Pelayanan Kantor' }])
    expect(JSON.stringify(res.body)).not.toContain('RAHASIA-TIDAK-BOLEH')
    expect(prisma.halamanInfo.findMany.mock.calls[0][0].where).toEqual({ terbit: true })
  })
  it('halaman: hanya yang terbit; mengembalikan judul, isi, dan tanggal ubah tanpa kolom internal', async () => {
    const res = await request(app).get('/api/publik/halaman/pelayanan-kantor')
    expect(res.status).toBe(200)
    expect(Object.keys(res.body.data).sort()).toEqual(['diubah', 'isi', 'judul', 'slug'])
    expect(res.body.data.diubah).toBe('2027-01-05')
    expect(prisma.halamanInfo.findFirst.mock.calls[0][0].where).toEqual({ slug: 'pelayanan-kantor', terbit: true })
  })
  it('halaman disembunyikan/tidak ada → 404; alamat halaman aneh tidak sampai ke basis data', async () => {
    prisma.halamanInfo.findFirst.mockResolvedValue(null)
    expect((await request(app).get('/api/publik/halaman/tidak-ada')).status).toBe(404)
    prisma.halamanInfo.findFirst.mockClear()
    for (const aneh of ['UPPER', 'a_b', 'a--b', '-a', `${'a'.repeat(61)}`, '%27%20OR%201=1']) expect((await request(app).get(`/api/publik/halaman/${aneh}`)).status).toBe(404)
    expect(prisma.halamanInfo.findFirst).not.toHaveBeenCalled()
  })
  it('jadwal publik memuat pelayan dan penanda siaran dari templat', async () => {
    const res = await request(app).get('/api/publik/jadwal?dari=2027-02-01&sampai=2027-02-28')
    expect(res.body.data[0]).toMatchObject({ pelayan: 'Pdt. Contoh, S.Th.', siaran: true })
  })
})
