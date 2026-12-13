export type Peran = 'ADMIN' | 'SEKRETARIAT' | 'KOORDINATOR_BIDANG' | 'PENGURUS_UPK' | 'MAJELIS' | 'LP4WG' | 'KEPALA_KANTOR' | 'MINISTERIUM'

export const PERAN_LABEL: Record<Peran, string> = {
  ADMIN: 'Admin', SEKRETARIAT: 'Sekretariat', KOORDINATOR_BIDANG: 'Ketua Bidang', PENGURUS_UPK: 'Pengurus UPK',
  MAJELIS: 'Penatua', LP4WG: 'LP4WG', KEPALA_KANTOR: 'Kepala Kantor', MINISTERIUM: 'Ministerium',
}

/** Peran yang melihat seluruh kegiatan dan dashboard (sama dengan sisi API). */
export const PERAN_LIHAT_SEMUA: readonly Peran[] = ['ADMIN', 'SEKRETARIAT', 'MAJELIS', 'LP4WG', 'KEPALA_KANTOR', 'MINISTERIUM']
export type StatusPengajuan = 'BELUM_DIBUKA' | 'DIBUKA' | 'DITUTUP' | 'PRA_MUKER' | 'MUKER' | 'DITETAPKAN'
export const URUTAN_TAHAP: readonly StatusPengajuan[] = ['BELUM_DIBUKA', 'DIBUKA', 'DITUTUP', 'PRA_MUKER', 'MUKER', 'DITETAPKAN']
export const LABEL_TAHAP: Record<StatusPengajuan, string> = {
  BELUM_DIBUKA: 'Penetapan pagu (belum dibuka)', DIBUKA: 'Penyusunan UPK (dibuka)', DITUTUP: 'Penyusunan ditutup',
  PRA_MUKER: 'Pra-muker (ketua bidang)', MUKER: 'Muker (admin/sekretariat)', DITETAPKAN: 'Ditetapkan (dikunci)',
}
export type StatusProgram = 'DRAFT' | 'DIAJUKAN'
export type KategoriWaktu = 'SEKALI' | 'PERIODE' | 'RENTANG' | 'TAHUN'
export type JenisSumberDana = 'GEREJA' | 'SWADAYA' | 'PENGGALANGAN' | 'DONASI'
export type JenisProgram = 'BARU' | 'LANJUTAN' | 'GABUNGAN'
export type StatusPagu = 'BELUM_MENGAJUKAN' | 'MANDIRI' | 'UNDER' | 'OVER' | 'SESUAI'
export type KlasifikasiPendanaan = 'MANDIRI_PENUH' | 'CAMPURAN' | 'BERGANTUNG_KAS'

export interface UnitRingkas {
  id: number
  kode: string
  nama: string
  singkatan: string | null
  bidangId: number
  jenis: 'UPK' | 'POS'
}

export interface Pengguna {
  id: number
  username: string
  nama: string
  email: string | null
  whatsapp: string | null
  peran: Peran
  unitId: number | null
  bidangId: number | null
  wajibGantiPassword: boolean
  unit: UnitRingkas | null
  bidang: { id: number; kode: string; nama: string } | null
}

export interface Tahun {
  id: number
  tahun: number
  nama: string
  statusPengajuan: StatusPengajuan
  rencanaBuka: string | null
  rencanaTutup: string | null
  praMukerTanggal: string | null
  mukerTanggal: string | null
  aktif: boolean
  /** Hanya untuk peran yang melihat seluruh pagu; selain itu null. */
  proyeksiKasJemaat: number | null
}

export interface PengurusBph {
  id: number
  unitId: number
  jabatan: 'KETUA' | 'SEKRETARIS' | 'BENDAHARA'
  nama: string
  whatsapp: string | null
  email: string | null
  aktif: boolean
  isContoh: boolean
}

export interface UnitMaster extends UnitRingkas {
  alias: string[]
  urutan: number
  aktif: boolean
  pagu: number | null
  pengurus?: PengurusBph[]
}

export interface Acuan {
  id: number
  tahunId: number
  jenis: 'VISI' | 'MISI' | 'SASARAN'
  kode: string
  nama: string
  deskripsi: string | null
  parentId: number | null
  urutan: number
  aktif: boolean
}

export interface Dukungan {
  aktif: boolean
  /** Format internasional tanpa plus (62812…) atau null */
  nomor: string | null
  /** Boleh memuat {nama} dan {unit} */
  pesan: string
}

export type JenisPerubahan = 'BARU' | 'PEMBARUAN' | 'PERBAIKAN'

export interface RilisItem {
  versi: string
  tanggal: string
  judul: string
  perubahan: Array<{ jenis: JenisPerubahan; teks: string }>
}

export interface InfoVersi {
  versi: string
  tanggal: string
  commit: string | null
  rilis: RilisItem[]
}

export interface Master {
  tahun: Tahun
  tahunList: Tahun[]
  dukungan: Dukungan
  paguBidang: Array<{ bidangId: number; nilai: number; catatan: string | null }>
  izin: { ubahPagu: boolean; alokasiBidangIds: number[] }
  bidang: Array<{ id: number; kode: string; nama: string; urutan: number }>
  unit: UnitMaster[]
  satuan: Array<{ id: number; nama: string; urutan: number; aktif: boolean }>
  kategoriBiaya: Array<{ id: number; nama: string; urutan: number; aktif: boolean }>
  acuan: Acuan[]
  program2026: Array<{ id: number; unitId: number; nama: string; kategori: 'A' | 'B' | 'C' | 'D'; bersyarat: boolean; rekomendasi: string | null }>
  checklist: Array<{ kode: string; label: string }>
  enum: { kategoriWaktu: KategoriWaktu[]; sumberDana: JenisSumberDana[]; jenisProgram: JenisProgram[] }
}

export interface ProgramRingkas {
  id: number
  nomor: string | null
  judul: string
  unit: UnitRingkas
  status: StatusProgram
  jenisProgram: JenisProgram
  totalRab: number
  gereja: number
  mandiri: number
  selisih: number
  jumlahKegiatan: number
  diajukanPada: string | null
  updatedAt: string
  isContoh: boolean
}

export interface ProgramDetail {
  id: number
  nomor: string | null
  tahun: { id: number; tahun: number; nama: string; statusPengajuan: StatusPengajuan }
  unit: UnitRingkas
  judul: string
  jenisProgram: JenisProgram
  program2026Id: number | null
  latarBelakang: string | null
  kebutuhan: string | null
  tujuan: string | null
  sasaranPenerima: string | null
  targetPeserta: number | null
  evaluasi: string | null
  picNama: string | null
  picWhatsapp: string | null
  checklist: Record<string, boolean>
  status: StatusProgram
  diajukanPada: string | null
  isContoh: boolean
  updatedAt: string
  /** Hak pengguna pada kegiatan ini, dihitung server. */
  izin: { ubah: boolean; ajukan: boolean; tarik: boolean; hapus: boolean; alasanUbah: string | null }
  acuanIds: number[]
  jadwal: Array<{ id: number; nama: string; kategoriWaktu: KategoriWaktu; tanggalMulai: string | null; tanggalSelesai: string | null; keteranganPeriode: string | null; lokasi: string | null; hasilLangsung: string | null }>
  indikator: Array<{ id: number; indikator: string; target: string; bukti: string }>
  rab: Array<{ id: number; kategoriId: number | null; kategori: string | null; uraian: string; perhitungan: string | null; volume: number; satuan: string; hargaSatuan: number; jumlah: number }>
  sumberDana: Array<{ jenis: JenisSumberDana; nilai: number; keterangan: string | null }>
  totalRab: number
  totalSumberDana: number
  selisih: number
  gereja: number
  mandiri: number
}

export interface RincianDana { gereja: number; swadaya: number; penggalangan: number; donasi: number; mandiri: number }
export interface CacahKlasifikasi { mandiriPenuh: number; campuran: number; bergantungKas: number }

export interface BarisDashboardUnit extends RincianDana {
  unitId: number
  kode: string
  nama: string
  singkatan: string | null
  jenis: 'UPK' | 'POS'
  bidangId: number
  /** Pos: pagu pos. UPK: alokasi indikatif (panduan). */
  pagu: number
  /** Total RAB program diajukan (semua sumber dana). */
  pengajuan: number
  draft: number
  tersedia: number
  status: StatusPagu
  jumlahDiajukan: number
  jumlahDraft: number
  klasifikasi: KlasifikasiPendanaan | null
  program: CacahKlasifikasi
  rabTanpaKas: number
}

export interface BarisDashboardBidang extends RincianDana {
  bidangId: number
  kode: string
  nama: string
  jumlahUnit: number
  pagu: number
  alokasiTerbagi: number
  belumDialokasikan: number
  pengajuan: number
  tersedia: number
  status: StatusPagu
  jumlahDiajukan: number
  program: CacahKlasifikasi
  rabTanpaKas: number
}

export interface Dashboard {
  tahun: Pick<Tahun, 'id' | 'tahun' | 'nama' | 'statusPengajuan'>
  unit: BarisDashboardUnit[]
  bidang: BarisDashboardBidang[]
  acuan: Array<{ acuanId: number; kode: string; nama: string; jenis: string; jumlahProgram: number; totalRabTerkait: number; rabBagi: number }>
  keselarasan: { jumlahDiajukan: number; denganAcuan: number; tanpaAcuan: number; rabTanpaAcuan: number; multiAcuan: number; totalRab: number }
  total: RincianDana & {
    pagu: number; pengajuan: number; draft: number; jumlahDiajukan: number; jumlahDraft: number; tersedia: number; rasioKemandirian: number | null
    proyeksiKasJemaat: number | null; selisihProyeksi: number | null; program: CacahKlasifikasi; rabTanpaKas: number
  }
  ringkasStatus: Record<StatusPagu, number>
}

export interface KonfigurasiRuangan { nama: string; kapasitas: number | null; keterangan: string | null }
export interface Ruangan {
  id: number
  kode: string | null
  nama: string
  lokasi: string | null
  deskripsi: string | null
  luasM2: number | null
  kapasitas: number | null
  fasilitas: string[]
  konfigurasi: KonfigurasiRuangan[] | null
  catatan: string | null
  urutan: number
  aktif: boolean
}

export type Visibilitas = 'PUBLIK' | 'MASUK' | 'INTERNAL'
export interface RefKalender { id: number; kode: string; label: string }
export interface WarnaKalender extends RefKalender { hex: string }
export interface PenandaKalender {
  id: number
  kode: string
  mulai: string // YYYY-MM-DD
  selesai: string
  nama: string
  keterangan: string | null
  statusTanggal: 'TERKONFIRMASI' | 'TENTATIF'
  sumber: 'DOKUMEN' | 'TURUNAN' | 'MANUAL'
  visibilitas: Visibilitas
  kategori: RefKalender
  subkategori: RefKalender
  warna: WarnaKalender | null
}
export interface TemaBulanKalender { id: number; kode: string; tahun: number; bulan: number; nama: string; tanggalBelumPasti: boolean; kategori: RefKalender }
export interface ReferensiKalender { kategori: RefKalender[]; subkategori: RefKalender[]; warna: WarnaKalender[] }

export type StatusPelaksanaan = 'TERKONFIRMASI' | 'TENTATIF' | 'DIBATALKAN'
export type JenisJadwalRutin = 'IBADAH_UMUM' | 'IBADAH_KATEGORIAL' | 'LAINNYA'
export interface Pelaksanaan {
  id: number
  jadwalRutinId: number | null
  tanggal: string // YYYY-MM-DD
  jamMulai: string // HH:MM
  jamSelesai: string
  nama: string
  ruangan: { id: number; nama: string } | null
  tempatLain: string | null
  unit: UnitRingkas | null
  status: StatusPelaksanaan
  diubahManual: boolean
  keterangan: string | null
  visibilitas: Visibilitas
  pelayan: string | null
  /** Disiarkan langsung (diturunkan dari jadwal rutin) */
  siaran: boolean
}
export interface JadwalRutin {
  id: number
  kode: string
  nama: string
  jenis: JenisJadwalRutin
  hari: number // 0 = Minggu
  jamMulai: string
  jamSelesai: string
  durasiMenit: number
  ruangan: { id: number; nama: string; aktif: boolean }
  unit: UnitRingkas | null
  berlakuDari: string
  berlakuSampai: string | null
  urutan: number
  aktif: boolean
  siaran: boolean
}
export interface HasilBuatJadwal { dibuat: number; sudahAda: number; dilewati: Array<{ tanggal: string; nama: string; alasan: string }> }
