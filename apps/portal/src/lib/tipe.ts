/** Bentuk data dari `GET /api/publik/*` di kegiatan-api (daftar putih; lihat apps/kegiatan-api/src/routes/publik.ts). */
export type StatusAcara = 'TERKONFIRMASI' | 'TENTATIF' | 'DIBATALKAN'
export type JenisAcara = 'IBADAH_UMUM' | 'IBADAH_KATEGORIAL' | 'LAINNYA' | 'KEGIATAN'

export interface Acara {
  id: number
  tanggal: string // YYYY-MM-DD
  jamMulai: string // HH:MM
  jamSelesai: string
  nama: string
  tempat: string | null
  unit: { nama: string; singkatan: string | null } | null
  jenis: JenisAcara
  status: StatusAcara
  /** Pengkhotbah/pelayan firman, bila sudah diisi */
  pelayan: string | null
  /** Disiarkan langsung (live streaming) */
  siaran: boolean
}

export interface Penanda {
  id: number
  mulai: string
  selesai: string
  nama: string
  tentatif: boolean
  kategori: { kode: string; label: string }
  warna: { kode: string; label: string; hex: string } | null
}

export interface TemaBulan { tahun: number; bulan: number; nama: string; tanggalBelumPasti: boolean }

export interface Beranda {
  hariIni: string
  ibadahBerikut: { tanggal: string; ibadah: Acara[]; penanda: Penanda[] } | null
  kegiatan: Acara[]
  kalender: Penanda[]
}
export interface DataKalender { penanda: Penanda[]; tema: TemaBulan[] }

/** Tautan siaran, alamat, Maps, dan daftar halaman info yang terbit (GET /api/publik/info). */
export interface InfoPortal {
  siaranUrl: string | null
  alamat: string | null
  mapsUrl: string | null
  halaman: Array<{ slug: string; judul: string }>
}
export interface HalamanInfo { slug: string; judul: string; isi: string; diubah: string }
