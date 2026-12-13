// Jadwal rutin mingguan GKJ Jakarta (keterangan Daru, 4 Des 2026). Durasi: ibadah umum 90 menit, kebaktian kategorial 60 menit.
// Kebaktian Pra Remaja berunit Komisi Anak (tidak ada unit Pra Remaja). Jam dalam WIB. hari: 0 = Minggu.
export interface JadwalAwal {
  kode: string
  nama: string
  jenis: 'IBADAH_UMUM' | 'IBADAH_KATEGORIAL'
  hari: number
  jam: string
  durasiMenit: number
  ruangan: string // nama ruangan (master)
  unit: string | null // kode unit (master)
  /** Disiarkan langsung (live streaming). Per warta GKJ Jakarta: hanya ibadah umum pagi dan siang; sore hanya di tempat. */
  siaran?: boolean
}

export const JADWAL_RUTIN_AWAL: readonly JadwalAwal[] = [
  { kode: 'RUTIN-IBADAH-PAGI', nama: 'Ibadah Pagi', jenis: 'IBADAH_UMUM', hari: 0, jam: '06:30', durasiMenit: 90, ruangan: 'Ruang Ibadah', unit: null, siaran: true },
  { kode: 'RUTIN-IBADAH-SIANG', nama: 'Ibadah Siang', jenis: 'IBADAH_UMUM', hari: 0, jam: '09:00', durasiMenit: 90, ruangan: 'Ruang Ibadah', unit: null, siaran: true },
  { kode: 'RUTIN-IBADAH-SORE', nama: 'Ibadah Sore', jenis: 'IBADAH_UMUM', hari: 0, jam: '17:00', durasiMenit: 90, ruangan: 'Ruang Ibadah', unit: null },
  { kode: 'RUTIN-KEBAKTIAN-ANAK', nama: 'Kebaktian Anak', jenis: 'IBADAH_KATEGORIAL', hari: 0, jam: '07:00', durasiMenit: 60, ruangan: 'Ruang Ibadah Anak', unit: 'KOMAN' },
  { kode: 'RUTIN-KEBAKTIAN-PRAREMAJA', nama: 'Kebaktian Pra Remaja', jenis: 'IBADAH_KATEGORIAL', hari: 0, jam: '07:00', durasiMenit: 60, ruangan: 'Ruang Pra Remaja', unit: 'KOMAN' },
  { kode: 'RUTIN-KEBAKTIAN-REMAJA', nama: 'Kebaktian Remaja', jenis: 'IBADAH_KATEGORIAL', hari: 0, jam: '07:00', durasiMenit: 60, ruangan: 'Ruang Remaja', unit: 'KOREM' },
  { kode: 'RUTIN-KEBAKTIAN-PEMUDA', nama: 'Kebaktian Pemuda', jenis: 'IBADAH_KATEGORIAL', hari: 0, jam: '09:00', durasiMenit: 60, ruangan: 'Ruang Pra Remaja', unit: 'KOMPA' },
]

/** Awal berlaku semua jadwal awal: mulai tahun kalender 2027. */
export const BERLAKU_DARI_AWAL = '2027-01-01'
