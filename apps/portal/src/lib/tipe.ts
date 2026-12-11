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
