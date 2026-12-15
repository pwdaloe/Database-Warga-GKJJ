/**
 * Penyusunan isi ekspor Excel kegiatan (murni, tanpa database dan tanpa pustaka Excel; mudah dites).
 * Setiap sheet datar (satu jenis baris, tanpa sel gabungan) agar langsung dapat di-pivot untuk analisa.
 */

export type Sel = string | number | null

export interface SheetEkspor {
  nama: string
  kepala: string[]
  baris: Sel[][]
  /** Lebar kolom (karakter); panjangnya sama dengan `kepala`. */
  lebar: number[]
  /** Indeks kolom (0-based) berisi rupiah, untuk format angka. */
  kolomRupiah: number[]
}

/**
 * Mencegah injeksi rumus: sel teks yang diawali = + - @ (atau tab/CR) dibaca Excel sebagai rumus.
 * Diberi awalan petik tunggal agar tetap teks. Angka tidak diubah.
 */
export function amanSel(v: string | number | null | undefined): Sel {
  if (v === null || v === undefined) return null
  if (typeof v === 'number') return v
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
}

const LABEL_STATUS = { DRAFT: 'Draft', DIAJUKAN: 'Diajukan' } as const
const LABEL_JENIS = { BARU: 'Baru', LANJUTAN: 'Lanjutan', GABUNGAN: 'Gabungan' } as const
const LABEL_WAKTU = { SEKALI: 'Sekali diberikan', PERIODE: 'Periode (berulang)', RENTANG: 'Rentang tanggal', TAHUN: 'Sepanjang tahun' } as const
const LABEL_PAGU = {
  UNDER: 'Di bawah pagu', OVER: 'Melebihi pagu', SESUAI: 'Sesuai pagu', MANDIRI: 'Tanpa Kas Jemaat', BELUM_MENGAJUKAN: 'Belum mengajukan',
} as const

export interface ProgramEkspor {
  nomor: string | null
  judul: string
  unit: { nama: string; bidangId: number }
  jenisProgram: keyof typeof LABEL_JENIS
  status: keyof typeof LABEL_STATUS
  diajukanPada: Date | null
  isContoh: boolean
  targetPeserta: number | null
  picNama: string | null
  latarBelakang: string | null
  kebutuhan: string | null
  tujuan: string | null
  sasaranPenerima: string | null
  evaluasi: string | null
  acuanIds: number[]
  totalRab: number
  gereja: number
  selisih: number
  sumberDana: Array<{ jenis: 'GEREJA' | 'SWADAYA' | 'PENGGALANGAN' | 'DONASI'; nilai: number }>
  jadwal: Array<{
    nama: string; kategoriWaktu: keyof typeof LABEL_WAKTU; tanggalMulai: string | null; tanggalSelesai: string | null
    keteranganPeriode: string | null; lokasi: string | null; hasilLangsung: string | null
  }>
  indikator: Array<{ indikator: string; target: string; bukti: string }>
  rab: Array<{ kategori: string | null; uraian: string; perhitungan: string | null; volume: number; satuan: string; hargaSatuan: number; jumlah: number }>
}

export interface UnitRingkasEkspor {
  bidangId: number
  nama: string
  jenis: 'UPK' | 'POS'
  pagu: number
  gereja: number
  tersedia: number
  status: keyof typeof LABEL_PAGU
  jumlahDiajukan: number
  jumlahDraft: number
  pengajuan: number
  swadaya: number
  penggalangan: number
  donasi: number
}

export interface MasukanEkspor {
  programs: ProgramEkspor[]
  unitRingkas: UnitRingkasEkspor[]
  /** id bidang -> nama */
  bidang: Map<number, string>
  /** id acuan -> "kode nama" */
  acuan: Map<number, string>
}

const tglId = (d: Date | null): string | null => (d ? d.toISOString().slice(0, 10) : null)
const dana = (p: ProgramEkspor, j: 'SWADAYA' | 'PENGGALANGAN' | 'DONASI'): number => p.sumberDana.filter((s) => s.jenis === j).reduce((n, s) => n + s.nilai, 0)

export function susunSheetEkspor(m: MasukanEkspor): SheetEkspor[] {
  const bidangDari = (id: number): string => m.bidang.get(id) ?? ''
  const nomorBaris = (p: ProgramEkspor): string | null => amanSel(p.nomor) as string | null

  const kegiatan: SheetEkspor = {
    nama: 'Kegiatan',
    kepala: [
      'Nomor', 'Bidang', 'Unit', 'Judul', 'Jenis', 'Status', 'Tanggal diajukan', 'Data contoh', 'Target peserta', 'PIC',
      'Latar belakang', 'Kebutuhan', 'Tujuan', 'Sasaran penerima', 'Rencana evaluasi', 'Acuan visi-misi',
      'Total anggaran', 'Dana Gereja', 'Swadaya', 'Penggalangan', 'Donasi', 'Selisih sumber dana', 'Jumlah jadwal',
    ],
    baris: m.programs.map((p) => [
      nomorBaris(p), amanSel(bidangDari(p.unit.bidangId)), amanSel(p.unit.nama), amanSel(p.judul), LABEL_JENIS[p.jenisProgram], LABEL_STATUS[p.status],
      tglId(p.diajukanPada), p.isContoh ? 'Ya' : 'Tidak', p.targetPeserta, amanSel(p.picNama),
      amanSel(p.latarBelakang), amanSel(p.kebutuhan), amanSel(p.tujuan), amanSel(p.sasaranPenerima), amanSel(p.evaluasi),
      amanSel(p.acuanIds.map((id) => m.acuan.get(id)).filter(Boolean).join('; ')),
      p.totalRab, p.gereja, dana(p, 'SWADAYA'), dana(p, 'PENGGALANGAN'), dana(p, 'DONASI'), p.selisih, p.jadwal.length,
    ]),
    lebar: [14, 24, 26, 40, 11, 11, 14, 11, 10, 20, 40, 40, 40, 30, 30, 36, 16, 16, 14, 14, 14, 16, 10],
    kolomRupiah: [16, 17, 18, 19, 20, 21],
  }

  const awal = (p: ProgramEkspor): Sel[] => [nomorBaris(p), amanSel(bidangDari(p.unit.bidangId)), amanSel(p.unit.nama), amanSel(p.judul), LABEL_STATUS[p.status]]
  const kepalaAwal = ['Nomor', 'Bidang', 'Unit', 'Judul kegiatan', 'Status']

  const rab: SheetEkspor = {
    nama: 'RAB',
    kepala: [...kepalaAwal, 'Kategori biaya', 'Uraian', 'Perhitungan', 'Volume', 'Satuan', 'Harga satuan', 'Jumlah'],
    baris: m.programs.flatMap((p) => p.rab.map((r) => [
      ...awal(p), amanSel(r.kategori ?? 'Tanpa kategori'), amanSel(r.uraian), amanSel(r.perhitungan), r.volume, amanSel(r.satuan), r.hargaSatuan, r.jumlah,
    ])),
    lebar: [14, 24, 26, 40, 11, 20, 40, 24, 9, 12, 14, 16],
    kolomRupiah: [10, 11],
  }

  const jadwal: SheetEkspor = {
    nama: 'Jadwal',
    kepala: [...kepalaAwal, 'Nama kegiatan', 'Kategori waktu', 'Tanggal mulai', 'Tanggal selesai', 'Keterangan periode', 'Lokasi', 'Hasil langsung'],
    baris: m.programs.flatMap((p) => p.jadwal.map((j) => [
      ...awal(p), amanSel(j.nama), LABEL_WAKTU[j.kategoriWaktu], j.tanggalMulai, j.tanggalSelesai, amanSel(j.keteranganPeriode), amanSel(j.lokasi), amanSel(j.hasilLangsung),
    ])),
    lebar: [14, 24, 26, 40, 11, 36, 18, 13, 13, 24, 24, 40],
    kolomRupiah: [],
  }

  const indikator: SheetEkspor = {
    nama: 'Indikator',
    kepala: [...kepalaAwal, 'Indikator', 'Target', 'Bukti'],
    baris: m.programs.flatMap((p) => p.indikator.map((i) => [...awal(p), amanSel(i.indikator), amanSel(i.target), amanSel(i.bukti)])),
    lebar: [14, 24, 26, 40, 11, 40, 20, 30],
    kolomRupiah: [],
  }

  const ringkasan: SheetEkspor = {
    nama: 'Ringkasan unit',
    kepala: [
      'Bidang', 'Unit', 'Jenis', 'Pagu', 'Dana Gereja diminta (diajukan)', 'Pagu tersedia', 'Status pagu',
      'Kegiatan diajukan', 'Kegiatan draft', 'Total anggaran diajukan', 'Swadaya (diajukan)', 'Penggalangan (diajukan)', 'Donasi (diajukan)',
    ],
    baris: m.unitRingkas.map((u) => [
      amanSel(bidangDari(u.bidangId)), amanSel(u.nama), u.jenis === 'POS' ? 'Pos biaya' : 'UPK', u.pagu, u.gereja, u.tersedia, LABEL_PAGU[u.status],
      u.jumlahDiajukan, u.jumlahDraft, u.pengajuan, u.swadaya, u.penggalangan, u.donasi,
    ]),
    lebar: [24, 30, 11, 16, 20, 16, 18, 11, 11, 20, 18, 20, 16],
    kolomRupiah: [3, 4, 5, 9, 10, 11, 12],
  }

  return [kegiatan, rab, jadwal, indikator, ringkasan]
}

/** Nama berkas: kegiatan-<tahun>-<YYYYMMDD>.xlsx, mis. kegiatan-2027-20261215.xlsx */
export function namaBerkasEkspor(tahun: number, sekarang: Date): string {
  return `kegiatan-${tahun}-${sekarang.toISOString().slice(0, 10).replaceAll('-', '')}.xlsx`
}
