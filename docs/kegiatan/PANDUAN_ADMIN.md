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
- Jadwal ibadah rutin, pemeriksaan bentrok ruang, dan penggabungan ibadah belum ada (fase A2 dan A3, lihat `ANALISA_KALENDER_RUANGAN.md`).

## Jadwal ibadah dan kegiatan (menu **Kalender > Jadwal**, v0.11.0)
Semua pengguna melihat; **admin, sekretariat, dan kepala kantor** mengelola.
- **Pekan**: kebaktian dan kegiatan berjam per hari (HP) atau per ruangan (layar lebar), dengan penanda tahun gerejawi di tiap hari. Kegiatan dapat diubah, dibatalkan (tetap tercatat, tidak terhapus), dipulihkan, atau dipindah ke luar gereja. Hanya kegiatan ketikan manual yang dapat dihapus.
- **Jadwal rutin**: templat mingguan. Awal: Ibadah Pagi 06.30, Siang 09.00, Sore 17.00 (Ruang Ibadah, 90 menit); Kebaktian Anak 07.00 (Ruang Ibadah Anak), Pra Remaja 07.00 dan Pemuda 09.00 (Ruang Pra Remaja), Remaja 07.00 (Ruang Remaja), masing-masing 60 menit. Pra Remaja berunit Komisi Anak.
- **Susun kebaktian per tanggal**: tombol "Buat jadwal {tahun}" membuat satu kebaktian per Minggu per jadwal (7 x 52 = 364 untuk 2027). Aman diulang; yang sudah ada tidak disentuh. Mengubah jadwal rutin hanya berlaku untuk kebaktian yang dibuat sesudahnya.
- **Bentrok**: dua kegiatan di ruangan dan tanggal yang sama tidak boleh beririsan jam (selesai 08.00 dan mulai 08.00 tidak bentrok). Server menolak dengan pesan yang menyebut kegiatan lawan. Kegiatan dibatalkan tidak menghalangi.
- Pemasangan di server: `db push` (tabel baru), `npm run db:seed` (menambah 7 templat jadwal rutin, idempoten), lalu buka Jadwal > Jadwal rutin > Buat jadwal 2027.
- Belum ada: penggabungan ibadah (mis. Pagi dan Siang digabung 08.00) dan penyesuaian hari raya (fase A3), serta catatan kehadiran/persembahan/petugas (fase D).

## Akun
- Buat akun dari menu **Akun**; password sementara tampil **sekali** dengan tombol kirim WhatsApp. Pengguna wajib menggantinya saat masuk pertama.
- **Ubah** (ikon pensil): nama, username, dan nomor WhatsApp. Setelah username diganti, pengguna masuk dengan username baru.
- **Reset** (ikon kunci) membuat password sementara baru dan langsung mengakhiri sesi pengguna yang sedang aktif. Permintaan reset bisa datang lewat tautan "Lupa password? Minta reset lewat WhatsApp" di halaman masuk (ke nomor Master > Dukungan; pesan memuat username).
- **Nonaktifkan** mencabut akses seketika dan dapat diaktifkan kembali. **Hapus** (ikon tempat sampah) menyembunyikan akun secara permanen dari daftar (data tetap di database untuk audit); username dan posisi pengurusnya bisa dipakai akun baru. Akun sendiri tidak dapat dihapus.
- Password baru ditolak bila memuat username atau berupa kata umum; minimal 10 karakter.
- Akun Admin/Sekretariat hanya dapat dikelola oleh Admin.

## Data contoh
Data berlabel *Contoh* (akun dan program) dapat dibuang di server: `npm run db:buang-contoh --workspace=apps/kegiatan-api` (menampilkan jumlah), lalu tambahkan `-- --ya` untuk menghapus. Posisi BPH tetap ada; ganti nama contohnya di menu Pengurus.

## Versi dan catatan rilis
Nomor versi tampil di footer dan halaman masuk; tautannya membuka **Apa yang baru** (`/versi`, publik). Setiap pembaruan, penambahan fitur, atau perbaikan bug dicatat di `apps/kegiatan-api/src/constants/rilis.ts` (entri baru di atas) dan nomor `version` di `package.json` API dan web dinaikkan sama (fitur baru = MINOR, perbaikan = PATCH). Tes menjaga keduanya tetap sama. Kode commit yang berjalan di VPS ditulis oleh `deploy/3-deploy-kegiatan.sh` ke `.deploy/kegiatan-version` dan tampil di halaman yang sama.
