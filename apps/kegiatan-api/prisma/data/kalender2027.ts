// Data awal kalender kegiatan 2027, dihasilkan dari docs/kegiatan/kalender-kegiatan-gkj-jakarta-2027.md (sumber: KALENDER_KEGIATAN_TAHUN_2027_1.docx).
// `kode` = id berkas (tetap, kunci impor ulang). `sumber: TURUNAN` = tanggal Minggu di antara awal dan akhir rangkaian, tentatif sampai dikonfirmasi.
// Impor idempoten dan tidak menimpa perubahan admin. Jangan ubah `kode` setelah masuk database.

export const KATEGORI_KALENDER = [
  { kode: "gerejawi", label: "Tahun Gerejawi" },
  { kode: "pgi", label: "Kegiatan PGI" },
  { kode: "sinode", label: "Kegiatan Sinode" },
  { kode: "gkj-jakarta", label: "Kegiatan GKJ Jakarta" },
] as const

export const SUBKATEGORI_KALENDER = [
  { kode: "minggu-khusus", label: "Minggu-Minggu Khusus" },
  { kode: "masa-paskah", label: "Masa Raya Paskah" },
  { kode: "masa-natal", label: "Masa Raya Natal" },
  { kode: "hari-raya", label: "Hari Raya / Peringatan" },
  { kode: "hari-doa", label: "Hari Doa" },
  { kode: "sakramen-perjamuan", label: "Pelayanan Sakramen Perjamuan" },
  { kode: "katekisasi", label: "Katekisasi" },
] as const

export const WARNA_LITURGI = [
  { kode: "putih", label: "Putih", hex: "#FFFFFF" },
  { kode: "ungu", label: "Ungu", hex: "#6B3FA0" },
  { kode: "merah", label: "Merah", hex: "#C62828" },
  { kode: "hitam", label: "Hitam", hex: "#212121" },
] as const

export interface PenandaAwal {
  kode: string
  mulai: string
  selesai: string
  nama: string
  kategori: string
  subkategori: string
  warna: string | null
  sumber: 'DOKUMEN' | 'TURUNAN'
  keterangan: string | null
}

export const PENANDA_2027: readonly PenandaAwal[] = [
  { kode: "EVT-2027-001", mulai: "2027-01-01", selesai: "2027-01-01", nama: "Buka Tahun", kategori: "gerejawi", subkategori: "masa-natal", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-002", mulai: "2027-01-06", selesai: "2027-01-06", nama: "Epifania", kategori: "gerejawi", subkategori: "masa-natal", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-003", mulai: "2027-01-10", selesai: "2027-01-10", nama: "Minggu Pembaptisan Yesus", kategori: "gerejawi", subkategori: "minggu-khusus", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-004", mulai: "2027-02-06", selesai: "2027-02-06", nama: "Katekisasi Pemula", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-005", mulai: "2027-02-06", selesai: "2027-02-06", nama: "Katekisasi Reguler", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-006", mulai: "2027-02-07", selesai: "2027-02-07", nama: "Minggu Transfigurasi", kategori: "gerejawi", subkategori: "minggu-khusus", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-007", mulai: "2027-02-07", selesai: "2027-02-07", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-008", mulai: "2027-02-07", selesai: "2027-02-07", nama: "Kelas Tumbuh", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-009", mulai: "2027-02-10", selesai: "2027-02-10", nama: "Rabu Abu", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-010", mulai: "2027-02-14", selesai: "2027-02-14", nama: "Minggu Prapaskah I", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-011", mulai: "2027-02-14", selesai: "2027-02-14", nama: "Sakramen Perjamuan Reguler", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-012", mulai: "2027-02-17", selesai: "2027-02-17", nama: "HUT Sinode GKJ", kategori: "sinode", subkategori: "hari-raya", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-013", mulai: "2027-02-21", selesai: "2027-02-21", nama: "Minggu Prapaskah II", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-014", mulai: "2027-02-28", selesai: "2027-02-28", nama: "Minggu Prapaskah III", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-015", mulai: "2027-03-05", selesai: "2027-03-05", nama: "Hari Doa Se-Dunia", kategori: "pgi", subkategori: "hari-doa", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-016", mulai: "2027-03-07", selesai: "2027-03-07", nama: "Minggu Prapaskah IV", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-017", mulai: "2027-03-07", selesai: "2027-03-07", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-018", mulai: "2027-03-14", selesai: "2027-03-14", nama: "Minggu Prapaskah V", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-019", mulai: "2027-03-21", selesai: "2027-03-21", nama: "Minggu Palma", kategori: "gerejawi", subkategori: "masa-paskah", warna: "merah", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-020", mulai: "2027-03-21", selesai: "2027-03-21", nama: "Minggu Sengsara", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-021", mulai: "2027-03-25", selesai: "2027-03-25", nama: "Kamis Putih", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: "Warna di dokumen sumber tertulis ungu; perlu dipastikan (kebiasaan: putih)." },
  { kode: "EVT-2027-022", mulai: "2027-03-26", selesai: "2027-03-26", nama: "Jumat Agung", kategori: "gerejawi", subkategori: "masa-paskah", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-023", mulai: "2027-03-26", selesai: "2027-03-26", nama: "Kematian Tuhan Yesus", kategori: "gerejawi", subkategori: "masa-paskah", warna: "hitam", sumber: "DOKUMEN", keterangan: "Pada hari yang sama Jumat Agung tertulis ungu dan Kematian Tuhan Yesus hitam di dokumen sumber; perlu dipastikan." },
  { kode: "EVT-2027-024", mulai: "2027-03-27", selesai: "2027-03-27", nama: "Sabtu Sunyi", kategori: "gerejawi", subkategori: "masa-paskah", warna: "hitam", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-025", mulai: "2027-03-28", selesai: "2027-03-28", nama: "Paskah", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-026", mulai: "2027-03-28", selesai: "2027-03-28", nama: "Sakramen Perjamuan Paskah", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-027", mulai: "2027-04-03", selesai: "2027-04-03", nama: "Katekisasi Pemula", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-028", mulai: "2027-04-04", selesai: "2027-04-04", nama: "Minggu Paskah II", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-029", mulai: "2027-04-11", selesai: "2027-04-11", nama: "Minggu Paskah III", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-030", mulai: "2027-04-11", selesai: "2027-04-11", nama: "Pelayanan Inisiasi", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-031", mulai: "2027-04-18", selesai: "2027-04-18", nama: "Minggu Paskah IV", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-032", mulai: "2027-04-25", selesai: "2027-04-25", nama: "Minggu Paskah V", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-033", mulai: "2027-05-02", selesai: "2027-05-02", nama: "Minggu Paskah VI", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-034", mulai: "2027-05-06", selesai: "2027-05-06", nama: "Kenaikan Tuhan Yesus", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-035", mulai: "2027-05-07", selesai: "2027-05-15", nama: "Pekan Doa Pentakosta", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-036", mulai: "2027-05-09", selesai: "2027-05-09", nama: "Minggu Paskah VII", kategori: "gerejawi", subkategori: "masa-paskah", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-037", mulai: "2027-05-16", selesai: "2027-05-16", nama: "Pentakosta", kategori: "gerejawi", subkategori: "masa-paskah", warna: "merah", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-038", mulai: "2027-05-23", selesai: "2027-05-23", nama: "Minggu Trinitas", kategori: "gerejawi", subkategori: "minggu-khusus", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-039", mulai: "2027-05-25", selesai: "2027-05-25", nama: "HUT PGI", kategori: "pgi", subkategori: "hari-raya", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-040", mulai: "2027-06-06", selesai: "2027-06-06", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-041", mulai: "2027-06-06", selesai: "2027-06-06", nama: "Kelas Tumbuh", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-042", mulai: "2027-06-13", selesai: "2027-06-13", nama: "Sakramen Perjamuan Reguler", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-043", mulai: "2027-06-21", selesai: "2027-06-21", nama: "HUT GKJ Jakarta", kategori: "gkj-jakarta", subkategori: "hari-raya", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-044", mulai: "2027-07-04", selesai: "2027-07-04", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-045", mulai: "2027-08-15", selesai: "2027-08-15", nama: "Sakramen Perjamuan Reguler", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-046", mulai: "2027-10-03", selesai: "2027-10-03", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-047", mulai: "2027-10-03", selesai: "2027-10-03", nama: "Kelas Tumbuh", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-048", mulai: "2027-10-03", selesai: "2027-10-03", nama: "Sakramen Perjamuan Se-Dunia", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-049", mulai: "2027-10-03", selesai: "2027-10-03", nama: "HPKD/HPII", kategori: "pgi", subkategori: "hari-raya", warna: null, sumber: "DOKUMEN", keterangan: "Hari Perjamuan Kudus se-Dunia (HPKD) dan Hari Pekabaran Injil Indonesia (HPII), dirayakan bersamaan pada Minggu pertama bulan Oktober. Menjadi tema ibadah pada ibadah Minggu itu." },
  { kode: "EVT-2027-050", mulai: "2027-10-31", selesai: "2027-10-31", nama: "Hari Reformasi Gereja", kategori: "pgi", subkategori: "hari-raya", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-051", mulai: "2027-11-07", selesai: "2027-11-07", nama: "Bina Pra Perkawinan", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-052", mulai: "2027-11-21", selesai: "2027-11-21", nama: "Minggu Kristus Raja", kategori: "gerejawi", subkategori: "minggu-khusus", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-053", mulai: "2027-11-27", selesai: "2027-11-27", nama: "Katekisasi Reguler", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-054", mulai: "2027-11-28", selesai: "2027-11-28", nama: "Minggu Adven I", kategori: "gerejawi", subkategori: "masa-natal", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-055", mulai: "2027-12-05", selesai: "2027-12-05", nama: "Minggu Adven II", kategori: "gerejawi", subkategori: "masa-natal", warna: "ungu", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-056", mulai: "2027-12-12", selesai: "2027-12-12", nama: "Minggu Adven III", kategori: "gerejawi", subkategori: "masa-natal", warna: "ungu", sumber: "TURUNAN", keterangan: null },
  { kode: "EVT-2027-057", mulai: "2027-12-12", selesai: "2027-12-12", nama: "Pelayanan Sidi", kategori: "gkj-jakarta", subkategori: "katekisasi", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-058", mulai: "2027-12-12", selesai: "2027-12-12", nama: "Sakramen Perjamuan Reguler", kategori: "gkj-jakarta", subkategori: "sakramen-perjamuan", warna: null, sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-059", mulai: "2027-12-19", selesai: "2027-12-19", nama: "Minggu Adven IV", kategori: "gerejawi", subkategori: "masa-natal", warna: "ungu", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-060", mulai: "2027-12-24", selesai: "2027-12-24", nama: "Natal Malam", kategori: "gerejawi", subkategori: "masa-natal", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-061", mulai: "2027-12-25", selesai: "2027-12-25", nama: "Natal Pagi", kategori: "gerejawi", subkategori: "masa-natal", warna: "putih", sumber: "DOKUMEN", keterangan: null },
  { kode: "EVT-2027-062", mulai: "2027-12-31", selesai: "2027-12-31", nama: "Tutup Tahun", kategori: "gerejawi", subkategori: "masa-natal", warna: "putih", sumber: "DOKUMEN", keterangan: null },
]

export interface TemaBulanAwal {
  kode: string
  tahun: number
  bulan: number
  nama: string
  kategori: string
  tanggalBelumPasti: boolean
}

export const TEMA_BULAN_2027: readonly TemaBulanAwal[] = [
  { kode: "BLN-2027-06", tahun: 2027, bulan: 6, nama: "Bulan HUT GKJ Jakarta", kategori: "gkj-jakarta", tanggalBelumPasti: false },
  { kode: "BLN-2027-07", tahun: 2027, bulan: 7, nama: "Bulan Pendidikan", kategori: "gkj-jakarta", tanggalBelumPasti: false },
  { kode: "BLN-2027-08", tahun: 2027, bulan: 8, nama: "Bulan Budaya & Kebangsaan", kategori: "gkj-jakarta", tanggalBelumPasti: false },
  { kode: "BLN-2027-09A", tahun: 2027, bulan: 9, nama: "Bulan Katakese Liturgi", kategori: "sinode", tanggalBelumPasti: false },
  { kode: "BLN-2027-09B", tahun: 2027, bulan: 9, nama: "Hari Doa Alkitab", kategori: "pgi", tanggalBelumPasti: true },
  { kode: "BLN-2027-10", tahun: 2027, bulan: 10, nama: "Bulan Keluarga", kategori: "sinode", tanggalBelumPasti: false },
]
