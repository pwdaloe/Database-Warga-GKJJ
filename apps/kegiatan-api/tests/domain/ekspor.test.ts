import { describe, it, expect } from 'vitest'
import { amanSel, namaBerkasEkspor, susunSheetEkspor, type ProgramEkspor } from '../../src/domain/ekspor.js'

const program = (ubah: Partial<ProgramEkspor> = {}): ProgramEkspor => ({
  nomor: '2027-U5-0010', judul: 'Retreat Remaja', unit: { nama: 'Komisi Remaja', bidangId: 1 }, jenisProgram: 'BARU', status: 'DIAJUKAN',
  diajukanPada: new Date('2026-11-20T03:00:00Z'), isContoh: false, targetPeserta: 40, picNama: 'Budi',
  latarBelakang: 'L', kebutuhan: 'K', tujuan: 'T', sasaranPenerima: 'S', evaluasi: 'E', acuanIds: [100, 101],
  totalRab: 5_000_000, gereja: 3_000_000, selisih: 0,
  sumberDana: [{ jenis: 'GEREJA', nilai: 3_000_000 }, { jenis: 'SWADAYA', nilai: 1_500_000 }, { jenis: 'DONASI', nilai: 500_000 }],
  jadwal: [{ nama: 'Retreat', kategoriWaktu: 'RENTANG', tanggalMulai: '2027-06-01', tanggalSelesai: '2027-06-03', keteranganPeriode: null, lokasi: 'Cipanas', hasilLangsung: null }],
  indikator: [{ indikator: 'Hadir', target: '40', bukti: 'Daftar hadir' }, { indikator: 'Puas', target: '80%', bukti: 'Survei' }],
  rab: [
    { kategori: 'Konsumsi', uraian: 'Makan', perhitungan: null, volume: 40, satuan: 'Orang', hargaSatuan: 100_000, jumlah: 4_000_000 },
    { kategori: null, uraian: 'Lain', perhitungan: null, volume: 1, satuan: 'Paket', hargaSatuan: 1_000_000, jumlah: 1_000_000 },
  ],
  ...ubah,
})

const masukan = (programs: ProgramEkspor[]) => ({
  programs,
  unitRingkas: [{ bidangId: 1, nama: 'Komisi Remaja', jenis: 'UPK' as const, pagu: 10_000_000, gereja: 3_000_000, tersedia: 7_000_000, status: 'UNDER' as const, jumlahDiajukan: 1, jumlahDraft: 0, pengajuan: 5_000_000, swadaya: 1_500_000, penggalangan: 0, donasi: 500_000 }],
  bidang: new Map([[1, 'Pelayanan Kategorial']]),
  acuan: new Map([[100, 'V1 Gereja yang bertumbuh'], [101, 'M2 Persekutuan']]),
})

describe('amanSel (cegah injeksi rumus)', () => {
  it('teks berawalan rumus diberi petik; teks biasa dan angka tidak berubah', () => {
    expect(amanSel('=HYPERLINK("x")')).toBe(`'=HYPERLINK("x")`)
    expect(amanSel('+62812')).toBe(`'+62812`)
    expect(amanSel('-1')).toBe(`'-1`)
    expect(amanSel('@SUM(A1)')).toBe(`'@SUM(A1)`)
    expect(amanSel('Retreat')).toBe('Retreat')
    expect(amanSel(-5)).toBe(-5)
    expect(amanSel(null)).toBeNull()
    expect(amanSel(undefined)).toBeNull()
  })
})

describe('susunSheetEkspor', () => {
  it('menghasilkan lima sheet dengan urutan tetap, kolom dan lebar selaras', () => {
    const sheets = susunSheetEkspor(masukan([program()]))
    expect(sheets.map((s) => s.nama)).toEqual(['Kegiatan', 'RAB', 'Jadwal', 'Indikator', 'Ringkasan unit'])
    for (const s of sheets) {
      expect(s.lebar).toHaveLength(s.kepala.length)
      for (const b of s.baris) expect(b).toHaveLength(s.kepala.length)
    }
  })

  it('Kegiatan: satu baris per kegiatan dengan bidang, status, acuan, dan pecahan dana', () => {
    const [k] = susunSheetEkspor(masukan([program(), program({ nomor: null, status: 'DRAFT', isContoh: true, diajukanPada: null })]))
    expect(k!.baris).toHaveLength(2)
    const h = (nama: string): number => k!.kepala.indexOf(nama)
    const b = k!.baris[0]!
    expect(b[h('Bidang')]).toBe('Pelayanan Kategorial')
    expect(b[h('Status')]).toBe('Diajukan')
    expect(b[h('Tanggal diajukan')]).toBe('2026-11-20')
    expect(b[h('Acuan visi-misi')]).toBe('V1 Gereja yang bertumbuh; M2 Persekutuan')
    expect([b[h('Total anggaran')], b[h('Dana Gereja')], b[h('Swadaya')], b[h('Penggalangan')], b[h('Donasi')]]).toEqual([5_000_000, 3_000_000, 1_500_000, 0, 500_000])
    expect(b[h('Jumlah jadwal')]).toBe(1)
    const draft = k!.baris[1]!
    expect([draft[h('Status')], draft[h('Data contoh')], draft[h('Tanggal diajukan')], draft[h('Nomor')]]).toEqual(['Draft', 'Ya', null, null])
  })

  it('sheet anak: satu baris per butir, membawa identitas kegiatan, dan jumlahnya cocok dengan total', () => {
    const sheets = susunSheetEkspor(masukan([program()]))
    const [k, rab, jadwal, indikator] = sheets
    expect(rab!.baris).toHaveLength(2)
    expect(jadwal!.baris).toHaveLength(1)
    expect(indikator!.baris).toHaveLength(2)
    const iJumlah = rab!.kepala.indexOf('Jumlah')
    expect(rab!.baris.reduce((n, r) => n + (r[iJumlah] as number), 0)).toBe(k!.baris[0]![k!.kepala.indexOf('Total anggaran')])
    expect(rab!.baris[0]!.slice(0, 5)).toEqual(['2027-U5-0010', 'Pelayanan Kategorial', 'Komisi Remaja', 'Retreat Remaja', 'Diajukan'])
    expect(rab!.baris[1]![rab!.kepala.indexOf('Kategori biaya')]).toBe('Tanpa kategori')
    expect(jadwal!.baris[0]![jadwal!.kepala.indexOf('Kategori waktu')]).toBe('Rentang tanggal')
  })

  it('kegiatan tanpa butir tidak menambah baris anak; daftar kosong tetap menghasilkan kepala kolom', () => {
    const [, rab, jadwal, indikator] = susunSheetEkspor(masukan([program({ rab: [], jadwal: [], indikator: [] })]))
    expect([rab!.baris.length, jadwal!.baris.length, indikator!.baris.length]).toEqual([0, 0, 0])
    const kosong = susunSheetEkspor({ ...masukan([]), unitRingkas: [] })
    expect(kosong.every((s) => s.baris.length === 0 && s.kepala.length > 0)).toBe(true)
  })

  it('teks isian pengguna yang berawalan rumus dinetralkan di semua sheet', () => {
    const jahat = program({
      judul: '=1+1', picNama: '@x', latarBelakang: '-cmd', unit: { nama: '+unit', bidangId: 1 },
      rab: [{ kategori: null, uraian: '=SUM(A1)', perhitungan: '=B1', volume: 1, satuan: '=s', hargaSatuan: 1, jumlah: 1 }],
      jadwal: [{ nama: '=j', kategoriWaktu: 'SEKALI', tanggalMulai: null, tanggalSelesai: null, keteranganPeriode: '+p', lokasi: '@l', hasilLangsung: '-h' }],
      indikator: [{ indikator: '=i', target: '+t', bukti: '@b' }],
    })
    for (const s of susunSheetEkspor(masukan([jahat]))) {
      for (const baris of s.baris) for (const sel of baris) expect(typeof sel === 'string' && /^[=+\-@]/.test(sel)).toBe(false)
    }
  })

  it('Ringkasan unit: pagu, dana Gereja, dan status berlabel', () => {
    const r = susunSheetEkspor(masukan([]))[4]!
    expect(r.baris[0]).toEqual(['Pelayanan Kategorial', 'Komisi Remaja', 'UPK', 10_000_000, 3_000_000, 7_000_000, 'Di bawah pagu', 1, 0, 5_000_000, 1_500_000, 0, 500_000])
  })
})

describe('namaBerkasEkspor', () => {
  it('memuat tahun anggaran dan tanggal', () => {
    expect(namaBerkasEkspor(2027, new Date('2026-12-15T10:00:00Z'))).toBe('kegiatan-2027-20261215.xlsx')
  })
})
