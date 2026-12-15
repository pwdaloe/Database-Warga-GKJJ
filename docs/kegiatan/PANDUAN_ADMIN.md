# Panduan Admin dan Sekretariat: kegiatan.gkjjakarta.org

Peran **Admin** dan **Sekretariat** mengelola master, akun, dan membuka/menutup pengajuan. **Penatua**, **LP4WG**, **Kepala Kantor**, dan **Ministerium** hanya melihat semua unit. **Ketua Bidang** melihat program bidangnya. **Pengurus UPK** (Ketua, Sekretaris, Bendahara unit) mengisi program unitnya.

## Siklus pengajuan
1. **Persiapan**: master diperiksa, akun dikirim, uji dengan satu UPK. Status pengajuan: *Belum dibuka*.
2. **Buka pengajuan**: Master → Tahun & jendela → Status *Dibuka* → Simpan (ada konfirmasi). Pengurus dapat membuat, mengubah, mengajukan, dan menarik.
3. **Tutup pengajuan**: status *Ditutup*. Pengurus tidak dapat lagi mengubah atau menarik. Admin/sekretariat tetap dapat menarik dan mengubah draft atas nama unit (tercatat di audit).
4. **Pra-muker dan muker**: pakai Dashboard (pagu vs pengajuan, per bidang, per visi-misi) dan Ringkasan per program.

Tanggal rencana buka/tutup, pra-muker, dan muker hanya informasi; **yang menentukan adalah status pengajuan**.

## Master (semua dapat diubah, tanpa kode)
- **Struktur & anggaran**: satu layar untuk memindah unit antar bidang, mengisi pagu per unit, melihat subtotal bidang dan total, serta menambah bidang. Pagu bidang adalah jumlah pagu unitnya.
- **Detail unit**: nama resmi, singkatan, nama lain (alias), status aktif, dan tambah unit/pos. Pos non-UPK (Penatalayanan, Ministerium, Kemajelisan) berjenis *Pos*.
- **Dukungan**: nomor WhatsApp pusat bantuan, pesan awal (boleh memuat `{nama}` dan `{unit}`), dan tombol aktif. Bila aktif, ikon WhatsApp tampil di kanan atas semua pengguna; nonaktif atau nomor kosong menyembunyikannya.
- **Pengurus (BPH)**: Ketua, Sekretaris, Bendahara per unit dengan nama, WhatsApp, email.
- **Visi & misi**: hierarki per tahun; menjadi pilihan "Acuan visi dan misi" di formulir.
- **Satuan** dan **Kategori biaya**: saran pada RAB dan dasar rekap.
- **Tahun baru**: salin pagu dan visi-misi dari tahun lain sebagai nilai awal, lalu ubah.

## Ruangan (menu **Ruangan**, v0.9.0)
Master ruangan gereja, terpisah dari menu Master. Dapat diubah oleh **admin, sekretariat, dan kepala kantor**; peran lain hanya melihat ruangan yang aktif.
- Awal: Ruang Ibadah, Ruang Serba Guna, Ruang Pra Remaja (hanya nama). Hanya **nama** yang wajib; sisanya dilengkapi bertahap.
- Isian: kode, lokasi (gedung/lantai), luas (m²), kapasitas maksimum, fasilitas (satu per baris), **konfigurasi ruangan** (tata ruang beserta kapasitasnya, mis. Teater 120, Kelas 60), deskripsi, catatan pemakaian.
- Tidak ada tombol hapus: ruangan yang tidak dipakai **dinonaktifkan** (hilang dari pilihan, riwayat aman).
- Pasang di server: tabel baru `ruangan` lewat `db push` (tabel baru, aman), lalu `npm run db:seed` untuk tiga ruangan awal (upsert, tidak menimpa isian).

## Kalender (menu **Kalender**, v0.10.0)
Tampilan bulan berisi **penanda**: tahun gerejawi, kegiatan PGI dan Sinode, dan agenda GKJ Jakarta bertanggal (tanpa jam, tanpa ruang). Semua pengguna dapat melihat; **admin, sekretariat, dan kepala kantor** dapat menambah, mengubah, dan menghapus.
- Ketuk tanggal untuk melihat penandanya. Titik berwarna = warna liturgi (putih bergaris tepi). Chip kategori di atas kisi menyaring tampilan.
- Penanda boleh berupa rentang (isi tanggal selesai). **Tanggal tentatif** diberi tanda kuning; hapus centang "tentatif" setelah dikonfirmasi gereja.
- 62 penanda 2027 diimpor dari `kalender-kegiatan-gkj-jakarta-2027.md`. Butir yang perlu dipastikan ada di keterangan penanda (Kamis Putih, Jumat Agung) dan di bagian akhir berkas itu.
- Tema bulan (mis. Bulan Keluarga) tampil di bawah nama bulan. Untuk saat ini tema hanya diisi lewat impor; layar pengubahnya menyusul.
- Pemasangan di server: `db push` (tabel baru, aman), lalu `npm run db:impor-kalender` (idempoten: hanya menambah, tidak menimpa suntingan). Dua ruangan baru (Ruang Ibadah Anak, Ruang Remaja) ditambah lewat menu Ruangan, atau lewat `db:seed`.
- Jadwal ibadah rutin dan pemeriksaan bentrok ruang ada di tab **Jadwal** (lihat bagian berikutnya). Penggabungan ibadah menyusul (fase A3, lihat `ANALISA_KALENDER_RUANGAN.md`).

## Jadwal ibadah dan kegiatan (menu **Kalender > Jadwal**, v0.11.0)
Semua pengguna melihat; **admin, sekretariat, dan kepala kantor** mengelola.
- **Pekan**: kebaktian dan kegiatan berjam per hari (HP) atau per ruangan (layar lebar), dengan penanda tahun gerejawi di tiap hari. Kegiatan dapat diubah, dibatalkan (tetap tercatat, tidak terhapus), dipulihkan, atau dipindah ke luar gereja. Hanya kegiatan ketikan manual yang dapat dihapus.
- **Jadwal rutin**: templat mingguan. Awal: Ibadah Pagi 06.30, Siang 09.00, Sore 17.00 (Ruang Ibadah, 90 menit); Kebaktian Anak 07.00 (Ruang Ibadah Anak), Pra Remaja 07.00 dan Pemuda 09.00 (Ruang Pra Remaja), Remaja 07.00 (Ruang Remaja), masing-masing 60 menit. Pra Remaja berunit Komisi Anak.
- **Susun kebaktian per tanggal**: tombol "Buat jadwal {tahun}" membuat satu kebaktian per Minggu per jadwal (7 x 52 = 364 untuk 2027). Aman diulang; yang sudah ada tidak disentuh. Mengubah jadwal rutin hanya berlaku untuk kebaktian yang dibuat sesudahnya.
- **Bentrok**: dua kegiatan di ruangan dan tanggal yang sama tidak boleh beririsan jam (selesai 08.00 dan mulai 08.00 tidak bentrok). Server menolak dengan pesan yang menyebut kegiatan lawan. Kegiatan dibatalkan tidak menghalangi.
- Pemasangan di server: `db push` (tabel baru), `npm run db:seed` (menambah 7 templat jadwal rutin, idempoten), lalu buka Jadwal > Jadwal rutin > Buat jadwal 2027.
- Belum ada: penggabungan ibadah (mis. Pagi dan Siang digabung 08.00) dan penyesuaian hari raya (fase A3), serta catatan kehadiran/persembahan/petugas (fase D).

## Siapa yang dapat melihat (v0.12.0)
Setiap penanda kalender dan kegiatan berjam punya pilihan **Siapa yang dapat melihat**: **Publik** (akan tampil di portal jemaat `my.gkjjakarta.org`) atau **Internal** (hanya pengguna aplikasi ini).
- **Entri baru yang Anda ketik otomatis Internal** (v0.13.1). Pilih **Publik** hanya untuk acara yang memang untuk jemaat. Kebaktian rutin yang dibuat lewat "Buat jadwal" dan penanda gerejawi bawaan tetap Publik.
- Data yang sudah ada sebelum v0.13.1 tidak berubah. Periksa sesekali di **Kalender > Jadwal** bahwa rapat majelis, rapat pengurus, dan urusan pribadi (mis. pernikahan, tanpa nama pasangan) bukan Publik.
- Yang tayang di portal hanya nama, tanggal, jam, tempat, penyelenggara, dan status. **Keterangan, anggaran, dan data pengurus tidak pernah tayang.**
- Kegiatan **Dibatalkan** tetap tampil di portal dengan status Dibatalkan; tanggal **tentatif** diberi label.
- Mengubah data lama tanpa menyentuh pilihan ini tidak mengubah visibilitasnya.

## Info portal jemaat (menu **Info Portal**, v0.13.0)
Untuk informasi yang **tetap** dan boleh dibuka jemaat **tanpa login** di my.gkjjakarta.org. Dapat dikelola admin, sekretariat, dan kepala kantor. Warta penuh **tidak** diunggah; warta tetap dibagikan lewat cara biasa.
- **Halaman info:** tulis teks biasa. `##` untuk judul bagian, `-` untuk daftar, `**tebal**`, dan tautan `[teks](https://...)`. Pratinjau di bawah formulir menunjukkan tampilan di portal. HTML, gambar, dan tabel tidak diterima.
- **Draf dan terbit:** halaman baru berstatus draf (tersembunyi). Centang "Tampilkan di portal jemaat" setelah diperiksa. Lima halaman awal (tentang gereja, layanan kantor, tata cara persembahan, peneguhan pernikahan, panduan kedukaan) sudah tersedia sebagai **draf**; periksa isinya, terutama keterangan rekening dan kontak, sebelum diterbitkan.
- **Hapus** bersifat permanen. Bila ragu, sembunyikan saja.
- **Jangan menulis** data pribadi (nomor telepon perorangan, alamat warga, data keuangan perorangan, nama warga yang sakit atau berduka, data anak): siapa pun dapat membacanya. Pernikahan, atestasi, dan pokok doa sakit tidak masuk portal.
- **Siaran dan lokasi:** bagian di atas daftar menyimpan tautan siaran ibadah (https, mis. kanal YouTube), alamat gereja, dan tautan Google Maps. Bila tautan siaran dikosongkan, tombol "Ikuti Siaran Ibadah" tidak tampil.
- **Pelayan firman:** di **Kalender > Jadwal > Pekan**, buka panel "Pelayan firman pekan ini", isi nama pengkhotbah tiap kebaktian, lalu Simpan. Hanya yang berubah yang disimpan. Nama tampil di portal dalam sekitar satu menit.
- **Siaran langsung:** di **Jadwal rutin**, centang "Disiarkan langsung" pada kebaktian yang disiarkan (saat ini Ibadah Pagi dan Ibadah Siang). Di produksi, templat yang sudah ada perlu dicentang sekali secara manual.

## Cara mengisi kalender dan jadwal (urutan kerja)
Untuk admin, sekretariat, dan kepala kantor. Menu **Kalender** punya tiga tab: **Kalender** (penanda bertanggal), **Jadwal** (kegiatan berjam), dan **Ruangan**.

**Langkah 1. Lengkapi ruangan (sekali, tab Ruangan).** Pastikan lima ruangan ada dan aktif: Ruang Ibadah, Ruang Ibadah Anak, Ruang Pra Remaja, Ruang Remaja, Ruang Serba Guna. Luas, kapasitas, fasilitas, dan konfigurasi boleh diisi menyusul.

**Langkah 2. Isi penanda (tab Kalender).**
1. Ketuk tanggal, lalu pilih tambah penanda.
2. Isi **Nama kegiatan**, **Kategori** dan **Subkategori** (tahun gerejawi, PGI, Sinode, GKJ Jakarta), **Tanggal mulai**. Kalau berlangsung beberapa hari, isi juga **Tanggal selesai**.
3. Untuk hari raya atau Minggu liturgi, pilih **Warna liturgi**. Tanggal yang belum pasti: centang **tentatif**, lalu hapus centangnya setelah dikonfirmasi gereja.
4. **Keterangan** dipakai untuk tema ibadah, misalnya tema HPKD/HPII pada Minggu pertama Oktober.
5. Penanda hanya menandai hari. Tidak ada jam dan ruang, dan tidak diperiksa bentrok.

**Langkah 3. Cek jadwal rutin (tab Jadwal > Jadwal rutin).** Ada 7 templat mingguan: tiga ibadah umum dan empat kebaktian kategorial. Untuk mengubahnya (misalnya jam), ubah templat. Isian templat: **Nama**, **Jenis**, **Hari**, **Jam mulai (WIB)**, **Durasi (menit)**, **Ruangan**, **Penyelenggara (unit)**, **Berlaku dari/sampai**. Perubahan hanya berlaku untuk kebaktian yang dibuat sesudahnya.

**Langkah 4. Buat jadwal setahun.** Di Jadwal rutin tekan **Buat jadwal {tahun}**. Sistem membuat satu kebaktian per Minggu per templat (2027: 364). Layar menampilkan jumlah **dibuat** dan **dilewati**; yang dilewati karena bentrok disebutkan alasannya. Boleh ditekan ulang kapan saja, tidak membuat ganda dan tidak menimpa ubahan manual.

**Langkah 5. Tambah kegiatan berjam di luar rutin (tab Jadwal > Pekan).**
1. Pilih pekan (tombol **Ke pekan ini** untuk kembali), lalu tambah kegiatan.
2. Isi **Nama kegiatan**, **Tanggal**, **Jam mulai** dan **Jam selesai**, **Unit penyelenggara**, **Status** (Terkonfirmasi atau Tentatif).
3. **Tempat**: pilih **Ruangan** di gereja, atau pilih tempat di luar gereja lalu isi **Nama tempat di luar gereja**. Kegiatan di luar gereja tidak diperiksa bentroknya.
4. Simpan. Bila ruangan dan jamnya beririsan dengan kegiatan lain, server menolak dan menyebut kegiatan yang bentrok. Ubah jam atau ruangan, lalu simpan lagi.

**Langkah 6. Perubahan sehari-hari.**
- Ibadah ditiadakan atau diganti jam: buka kegiatannya di Pekan lalu ubah jam atau ruangannya. Untuk meniadakan, ubah **Status** menjadi **Dibatalkan** (tetap tercatat, tidak menghalangi ruangan); **Pulihkan** untuk mengaktifkannya lagi.
- Hapus hanya untuk kegiatan yang diketik manual. Kebaktian hasil jadwal rutin dibatalkan, bukan dihapus.
- Penggabungan ibadah sementara (Pagi dan Siang jadi 08.00): untuk saat ini ubah jam kebaktian terkait per tanggal secara manual. Fitur penggabungan otomatis menyusul di fase A3.

**Kesalahan umum**
- *Bentrok ruang*: periksa apakah kegiatan lain, termasuk yang berstatus Tentatif, memakai ruangan yang sama. Kegiatan Dibatalkan tidak menghalangi. Jam selesai yang sama dengan jam mulai kegiatan lain tidak dianggap bentrok.
- *Jadwal 2027 belum muncul*: tombol Buat jadwal belum ditekan, atau ruangan templat belum aktif.
- *Penanda tidak tampil*: periksa chip kategori di atas kisi; penyaring mungkin masih aktif.

## Akun
- Buat akun dari menu **Akun**; password sementara tampil **sekali** dengan tombol kirim WhatsApp. Pengguna wajib menggantinya saat masuk pertama.
- **Ubah** (ikon pensil): nama, username, dan nomor WhatsApp. Setelah username diganti, pengguna masuk dengan username baru.
- **Reset** (ikon kunci) membuat password sementara baru dan langsung mengakhiri sesi pengguna yang sedang aktif. Permintaan reset bisa datang lewat tautan "Lupa password? Minta reset lewat WhatsApp" di halaman masuk (ke nomor Master > Dukungan; pesan memuat username).
- **Nonaktifkan** mencabut akses seketika dan dapat diaktifkan kembali. **Hapus** (ikon tempat sampah) menyembunyikan akun secara permanen dari daftar (data tetap di database untuk audit); username dan posisi pengurusnya bisa dipakai akun baru. Akun sendiri tidak dapat dihapus.
- Password baru ditolak bila memuat username atau berupa kata umum; minimal 10 karakter.
- Akun Admin/Sekretariat hanya dapat dikelola oleh Admin.

## Unduh Excel (menu **Kegiatan**, v0.14.0)
Tombol **Unduh Excel** di samping "Kegiatan baru" mengunduh seluruh kegiatan tahun anggaran aktif untuk dianalisa. Filter unit dan status di daftar ikut diterapkan; kosongkan filter untuk mengunduh semuanya. Draft ikut diunduh, bedakan lewat kolom **Status**.

Berkas `kegiatan-<tahun>-<tanggal>.xlsx` berisi lima sheet, masing-masing datar (satu jenis baris, tanpa sel gabungan) sehingga dapat langsung dibuat pivot:
- **Kegiatan**: satu baris per kegiatan (bidang, unit, status, narasi, acuan visi-misi, total anggaran, pecahan sumber dana).
- **RAB**, **Jadwal**, **Indikator**: satu baris per butir, diawali nomor, bidang, unit, dan judul kegiatan sehingga dapat digabung dengan sheet Kegiatan.
- **Ringkasan unit**: pagu, dana Gereja diminta, dan sisa pagu per unit. Angkanya hanya menghitung kegiatan **Diajukan** (sama dengan Dashboard), sedangkan sheet lain memuat draft juga.

Cakupan mengikuti hak akses daftar kegiatan: pengurus UPK hanya unitnya (dapat dipakai sebagai cadangan), ketua bidang hanya bidangnya, peran lain semua unit. Setiap unduhan tercatat di log audit (aksi EKSPOR). Berkas yang sudah diunduh tidak lagi dilindungi aplikasi; simpan dan bagikan seperlunya. Nomor WhatsApp PIC sengaja tidak disertakan.

## Data contoh
Data berlabel *Contoh* (akun dan program) dapat dibuang di server: `npm run db:buang-contoh --workspace=apps/kegiatan-api` (menampilkan jumlah), lalu tambahkan `-- --ya` untuk menghapus. Posisi BPH tetap ada; ganti nama contohnya di menu Pengurus.

## Versi dan catatan rilis
Nomor versi tampil di footer dan halaman masuk; tautannya membuka **Apa yang baru** (`/versi`, publik). Setiap pembaruan, penambahan fitur, atau perbaikan bug dicatat di `apps/kegiatan-api/src/constants/rilis.ts` (entri baru di atas) dan nomor `version` di `package.json` API dan web dinaikkan sama (fitur baru = MINOR, perbaikan = PATCH). Tes menjaga keduanya tetap sama. Kode commit yang berjalan di VPS ditulis oleh `deploy/3-deploy-kegiatan.sh` ke `.deploy/kegiatan-version` dan tampil di halaman yang sama.
