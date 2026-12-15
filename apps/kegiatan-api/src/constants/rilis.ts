/**
 * Catatan rilis aplikasi Kegiatan. Tambahkan entri BARU DI ATAS setiap ada pembaruan, penambahan fitur, atau perbaikan bug,
 * dan samakan `versi` dengan "version" di package.json apps/kegiatan-api dan apps/kegiatan-web (dijaga oleh tes).
 * Versi mengikuti semver: MAJOR.MINOR.PATCH (fitur baru = MINOR, perbaikan bug = PATCH).
 */
export type JenisPerubahan = 'BARU' | 'PEMBARUAN' | 'PERBAIKAN'

export interface Rilis {
  versi: string
  /** YYYY-MM-DD */
  tanggal: string
  judul: string
  perubahan: Array<{ jenis: JenisPerubahan; teks: string }>
}

export const RILIS: readonly Rilis[] = [
  {
    versi: '0.14.0',
    tanggal: '2026-12-15',
    judul: 'Unduh seluruh kegiatan ke Excel',
    perubahan: [
      { jenis: 'BARU', teks: 'Tombol "Unduh Excel" di menu Kegiatan, di samping "Kegiatan baru". Berkas berisi lima sheet datar siap di-pivot untuk analisa: Kegiatan, RAB, Jadwal, Indikator, dan Ringkasan unit (pagu dan dana Gereja per unit).' },
      { jenis: 'BARU', teks: 'Kegiatan berstatus Draft ikut diunduh (ada kolom Status untuk menyaring). Filter unit dan status di daftar ikut diterapkan. Data contoh ditandai di kolom "Data contoh".' },
      { jenis: 'PEMBARUAN', teks: 'Cakupan unduhan sama dengan daftar kegiatan: pengurus UPK hanya unitnya sendiri (cocok sebagai cadangan), ketua bidang hanya bidangnya, peran lain seluruh unit. Setiap unduhan tercatat di log audit.' },
    ],
  },
  {
    versi: '0.13.2',
    tanggal: '2026-12-15',
    judul: 'Perbaikan galat saat membuka aplikasi dari perangkat baru',
    perubahan: [
      { jenis: 'PERBAIKAN', teks: 'Membuka aplikasi dari perangkat atau browser yang belum pernah memakainya (mis. lewat paket data) bisa menampilkan "Application error: a client-side exception". Halaman awal kini selalu dibuat segar, dan proses deploy membersihkan sisa cache halaman lama.' },
    ],
  },
  {
    versi: '0.13.1',
    tanggal: '2026-12-13',
    judul: 'Entri baru tertutup secara bawaan',
    perubahan: [
      { jenis: 'PEMBARUAN', teks: 'Kegiatan berjam dan penanda kalender yang baru diketik kini otomatis berstatus Internal. Pilih Publik hanya untuk acara yang memang untuk jemaat, sehingga lupa memilih tidak lagi membuat rapat atau urusan pribadi tampil di portal.' },
      { jenis: 'PEMBARUAN', teks: 'Kebaktian rutin dari "Buat jadwal" dan penanda gerejawi bawaan tetap Publik. Data yang sudah ada tidak berubah.' },
    ],
  },
  {
    versi: '0.13.0',
    tanggal: '2026-12-13',
    judul: 'Info portal jemaat, pelayan firman, dan siaran langsung',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Info Portal: halaman informasi tetap untuk jemaat (jam kantor, tata cara persembahan, prosedur pernikahan, panduan kedukaan, dan sejenisnya) ditulis sebagai teks sederhana, dapat disimpan sebagai draf, diterbitkan, atau disembunyikan, dengan pratinjau. Dapat diakses admin, sekretariat, dan kepala kantor.' },
      { jenis: 'BARU', teks: 'Pengaturan portal: tautan siaran ibadah (mis. YouTube), alamat gereja, dan tautan Google Maps. Tautan hanya diterima bila berupa https.' },
      { jenis: 'BARU', teks: 'Pengkhotbah atau pelayan firman per kebaktian. Panel "Pelayan firman pekan ini" di tab Pekan mengisi semua kebaktian rutin sepekan sekaligus; juga dapat diisi dari formulir kegiatan.' },
      { jenis: 'BARU', teks: 'Penanda "Disiarkan langsung" pada jadwal rutin, agar portal jemaat menampilkan lencana siaran dan keterangan jam siaran.' },
      { jenis: 'BARU', teks: 'Portal jemaat (v0.2.0): tab Info, tombol "Ikuti Siaran Ibadah", pelayan firman dan lencana siaran di jadwal. Warta penuh sengaja tidak dipublikasikan.' },
      { jenis: 'PERBAIKAN', teks: 'Data yang terlalu besar kini dijawab dengan pesan "terlalu besar" (413), bukan galat server.' },
    ],
  },
  {
    versi: '0.12.0',
    tanggal: '2026-12-11',
    judul: 'Landasan portal jemaat: siapa yang dapat melihat',
    perubahan: [
      { jenis: 'BARU', teks: 'Setiap penanda kalender dan kegiatan berjam kini punya pilihan "Siapa yang dapat melihat": Publik (akan tampil di portal jemaat my.gkjjakarta.org) atau Internal (hanya pengurus, mis. rapat majelis). Semua data yang sudah ada otomatis Publik; ubah ke Internal untuk yang tidak boleh tayang.' },
      { jenis: 'BARU', teks: 'Layanan baca-saja untuk portal jemaat: beranda (ibadah berikutnya, kegiatan terdekat), jadwal, kalender, dan langganan kalender (ICS). Hanya memuat data Publik dan tidak memuat keterangan, anggaran, atau data pengurus. Kegiatan yang dibatalkan tetap tampil dengan status Dibatalkan, tanggal tentatif diberi label.' },
    ],
  },
  {
    versi: '0.11.0',
    tanggal: '2026-12-05',
    judul: 'Jadwal ibadah dan kebaktian per ruangan',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Jadwal: tampilan pekan per hari atau per ruangan, berisi kebaktian dan kegiatan berjam, lengkap dengan penanda tahun gerejawi pada hari yang sama.' },
      { jenis: 'BARU', teks: 'Jadwal rutin mingguan: Ibadah Pagi 06.30, Siang 09.00, Sore 17.00 (Ruang Ibadah), serta Kebaktian Anak, Pra Remaja, Remaja, dan Pemuda. Dapat diubah atau ditambah sekretariat dan kepala kantor.' },
      { jenis: 'BARU', teks: 'Tombol "Buat jadwal" menyusun satu kebaktian untuk setiap tanggal dalam setahun. Aman diulang: yang sudah ada tidak diubah, dan yang bentrok dilewati serta dilaporkan.' },
      { jenis: 'BARU', teks: 'Bentrok ruangan dicegah: dua kegiatan di ruangan dan tanggal yang sama tidak boleh beririsan jam. Kegiatan dapat dibatalkan, dipulihkan, atau dilaksanakan di luar gereja.' },
    ],
  },
  {
    versi: '0.10.0',
    tanggal: '2026-12-04',
    judul: 'Kalender kegiatan: tahun gerejawi 2027',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Kalender: tampilan bulan dengan penanda tahun gerejawi, kegiatan PGI dan Sinode, serta agenda GKJ Jakarta 2027 (62 penanda, termasuk Paskah, Pentakosta, Adven, dan Natal), lengkap dengan warna liturgi dan tema bulanan.' },
      { jenis: 'BARU', teks: 'Admin, sekretariat, dan kepala kantor dapat menambah, mengubah, dan menghapus penanda; tanggal yang masih perlu dikonfirmasi diberi tanda "Tanggal tentatif".' },
      { jenis: 'BARU', teks: 'Daftar penanda dapat disaring per kategori. Satu penanda dapat berupa rentang beberapa hari (mis. Pekan Doa Pentakosta).' },
      { jenis: 'PEMBARUAN', teks: 'Menu Ruangan kini berada satu kelompok dengan Kalender. Ruangan awal bertambah: Ruang Ibadah Anak dan Ruang Remaja.' },
    ],
  },
  {
    versi: '0.9.0',
    tanggal: '2026-12-04',
    judul: 'Master ruangan gereja',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Ruangan: daftar ruangan gereja (awal: Ruang Ibadah, Ruang Serba Guna, Ruang Pra Remaja) yang diisi sekretariat dan kepala kantor.' },
      { jenis: 'BARU', teks: 'Tiap ruangan dapat diberi kode, lokasi, luas (m²), kapasitas, daftar fasilitas, dan konfigurasi tata ruang (mis. Teater 120 orang, Kelas 60 orang), serta dinonaktifkan bila tidak dipakai.' },
      { jenis: 'PEMBARUAN', teks: 'Semua pengguna dapat melihat daftar ruangan aktif; ini dasar untuk kalender kegiatan dan pilihan tempat berikutnya.' },
    ],
  },
  {
    versi: '0.8.0',
    tanggal: '2026-11-29',
    judul: 'Keselarasan visi-misi lebih jelas di dashboard',
    perubahan: [
      { jenis: 'PEMBARUAN', teks: 'Dashboard, kartu keselarasan dengan visi dan misi: RAB tiap kegiatan kini dibagi rata ke acuan yang dipilihnya, sehingga seluruh persen berjumlah 100% (termasuk baris "Tanpa acuan"). RAB utuh per acuan tetap ditampilkan sebagai keterangan.' },
      { jenis: 'BARU', teks: 'Bar proporsi pada tiap acuan, penanda merah "Belum ada kegiatan" untuk celah, dan ringkasan: berapa kegiatan sudah punya acuan, berapa tanpa acuan, dan berapa menaut ke dua acuan atau lebih.' },
      { jenis: 'PEMBARUAN', teks: 'Judul kartu menyebut cakupan angka (Seluruh gereja, Bidang Anda, atau Unit Anda).' },
    ],
  },
  {
    versi: '0.7.0',
    tanggal: '2026-11-29',
    judul: 'Login lebih mudah dan lebih aman',
    perubahan: [
      { jenis: 'BARU', teks: 'Ikon mata pada kolom password di halaman masuk dan halaman ganti password, untuk melihat password sebelum dikirim.' },
      { jenis: 'BARU', teks: 'Tombol "Lupa password? Minta reset lewat WhatsApp" di halaman masuk; pesan ke sekretariat sudah memuat username yang diketik.' },
      { jenis: 'PEMBARUAN', teks: 'Password baru ditolak bila memuat username, berupa kata umum (mis. "password", "gkjjakarta"), atau pola yang mudah ditebak.' },
      { jenis: 'PEMBARUAN', teks: 'Saat password diganti atau direset admin, sesi lama langsung berakhir. Sesi pada perangkat yang sedang dipakai mengganti password tetap berjalan.' },
    ],
  },
  {
    versi: '0.6.1',
    tanggal: '2026-11-29',
    judul: 'Panduan hapus akun dan ubah username',
    perubahan: [
      { jenis: 'PEMBARUAN', teks: 'Panduan Admin dan Sekretariat kini menjelaskan ubah akun (nama, username, WhatsApp) dan hapus akun, serta menambah pertanyaan tentang pergantian pengurus.' },
    ],
  },
  {
    versi: '0.6.0',
    tanggal: '2026-11-28',
    judul: 'Hapus akun dan ubah username',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Akun pengguna: tombol hapus (ikon tempat sampah). Akun yang dihapus tidak tampil dan tidak bisa masuk, tetapi datanya tetap tersimpan di database (soft delete) agar jejak audit utuh. Username dan posisi pengurusnya dapat dipakai lagi.' },
      { jenis: 'PEMBARUAN', teks: 'Tombol ubah (ikon pensil) kini membuka form nama, username, dan nomor WhatsApp; sebelumnya hanya nomor WhatsApp.' },
    ],
  },
  {
    versi: '0.5.2',
    tanggal: '2026-11-16',
    judul: 'Perbaikan istilah pada pesan kelengkapan',
    perubahan: [
      { jenis: 'PERBAIKAN', teks: 'Pesan "belum lengkap untuk diajukan" kini menyebut "Aktivitas 1, 2, …" untuk butir rencana aktivitas dan jadwal (sebelumnya "Kegiatan 1, 2, …", yang membingungkan dengan nama kegiatan).' },
    ],
  },
  {
    versi: '0.5.1',
    tanggal: '2026-11-16',
    judul: 'Menu Panduan',
    perubahan: [
      { jenis: 'BARU', teks: 'Menu Panduan untuk semua peran, dan dapat dibuka tanpa masuk (alamat /panduan): alur siklus anggaran, cara mengisi tiap bagian formulir, panduan per peran, serta pertanyaan dan istilah.' },
      { jenis: 'BARU', teks: 'Tombol "Kirim masukan" pada Panduan membuka WhatsApp pusat bantuan dengan pesan awal masukan panduan.' },
    ],
  },
  {
    versi: '0.5.0',
    tanggal: '2026-11-14',
    judul: 'Kirim akses lewat WhatsApp',
    perubahan: [
      { jenis: 'BARU', teks: 'Tombol WhatsApp pada Akun pengguna (admin dan sekretariat): menyiapkan pesan "aplikasi sudah dapat diakses" berisi alamat, username, dan password sementara, lalu membuka WhatsApp ke nomor pengguna.' },
      { jenis: 'BARU', teks: 'Nomor WhatsApp akun dapat diubah atau dikosongkan dari layar Akun pengguna; nomor yang tidak valid ditolak.' },
      { jenis: 'BARU', teks: 'Pengguna yang sudah mengganti password menerima pesan pengingat tanpa password, dan akunnya tidak diubah.' },
    ],
  },
  {
    versi: '0.4.1',
    tanggal: '2026-11-14',
    judul: 'Istilah "program" menjadi "kegiatan"',
    perubahan: [
      { jenis: 'PEMBARUAN', teks: 'Seluruh layar dan pesan kini memakai istilah "kegiatan" (menu, daftar, formulir, dashboard, dan pesan kesalahan), menggantikan "program" atau "program kerja".' },
      { jenis: 'PEMBARUAN', teks: 'Butir rincian di dalam formulir kini disebut "aktivitas" (Nama aktivitas, Rencana aktivitas dan jadwal) agar tidak sama dengan nama kegiatan.' },
    ],
  },
  {
    versi: '0.4.0',
    tanggal: '2026-11-10',
    judul: 'Pagu bidang, dana Gereja, dan tahap pra-muker',
    perubahan: [
      { jenis: 'BARU', teks: 'Pagu ditetapkan per bidang (batas dana Gereja) dan per pos Penatalayanan, Ministerium, dan Kemajelisan. Alokasi per UPK kini hanya panduan yang dibagi ketua bidang saat pra-muker.' },
      { jenis: 'BARU', teks: 'Proyeksi Kas Jemaat tahun anggaran sebagai pembanding total pagu di dashboard.' },
      { jenis: 'BARU', teks: 'Tahap siklus anggaran: penyusunan UPK, pra-muker (ketua bidang dan admin), muker (admin dan sekretariat), lalu ditetapkan (dikunci). Angka Usulan UPK dipotret otomatis saat pra-muker dimulai.' },
      { jenis: 'BARU', teks: 'Halaman Alokasi untuk ketua bidang: membagi pagu bidang ke UPK dan melihat usulan dana Gereja di samping alokasinya.' },
      { jenis: 'PEMBARUAN', teks: 'Dashboard membandingkan pagu dengan dana Gereja yang diminta (bukan total anggaran), merinci swadaya, penggalangan, dan donasi, serta menandai program yang mandiri penuh, campuran, atau bergantung Kas Jemaat.' },
      { jenis: 'PEMBARUAN', teks: 'Ketua bidang dapat membuat dan mengubah program di bidangnya pada tahap pra-muker; program yang sudah diajukan diubah langsung tanpa ditarik.' },
      { jenis: 'PEMBARUAN', teks: 'Perubahan pagu dan alokasi mencatat nilai lama dan baru di jejak audit.' },
    ],
  },
  {
    versi: '0.3.0',
    tanggal: '2026-10-27',
    judul: 'Pemberitahuan saat aplikasi diperbarui',
    perubahan: [
      { jenis: 'BARU', teks: 'Bar kuning "Aplikasi sedang diperbarui" selama pembaruan berlangsung, meminta pengguna menyimpan pekerjaan dan memuat ulang halaman setelah selesai.' },
      { jenis: 'BARU', teks: 'Bar biru "Versi baru tersedia" dengan tombol Muat ulang bila aplikasi sudah diperbarui, juga bila halaman lama gagal memuat berkas.' },
    ],
  },
  {
    versi: '0.2.0',
    tanggal: '2026-10-27',
    judul: 'Logo, versi aplikasi, dan bantuan WhatsApp',
    perubahan: [
      { jenis: 'BARU', teks: 'Logo GKJ pada halaman masuk dan pojok kiri atas.' },
      { jenis: 'BARU', teks: 'Nomor versi dan halaman "Apa yang baru" yang mencatat setiap pembaruan, penambahan, dan perbaikan.' },
      { jenis: 'BARU', teks: 'Ikon WhatsApp di kanan atas untuk menghubungi pusat bantuan. Nomor dan pesan awalnya diatur admin di Master data > Dukungan.' },
      { jenis: 'PERBAIKAN', teks: 'Batas percobaan masuk kini hanya menghitung login yang gagal, sehingga banyak pengurus yang masuk dari jaringan yang sama tidak saling terkunci.' },
    ],
  },
  {
    versi: '0.1.0',
    tanggal: '2026-10-27',
    judul: 'Rilis pertama di produksi',
    perubahan: [
      { jenis: 'BARU', teks: 'Pengajuan program kerja UPK dengan formulir 10 bagian, rencana anggaran biaya, dan sumber dana.' },
      { jenis: 'BARU', teks: 'Dashboard pagu dan pengajuan per unit, bidang, dan acuan visi-misi.' },
      { jenis: 'BARU', teks: 'Master data: struktur dan anggaran (7 bidang, UPK, dan pos biaya), pengurus, visi-misi, satuan, dan kategori biaya.' },
      { jenis: 'BARU', teks: 'Akun per pengurus unit, Ketua Bidang, dan pengawas (Penatua, LP4WG, Kepala Kantor, Ministerium).' },
    ],
  },
]

export const RILIS_TERBARU: Rilis = RILIS[0]!
