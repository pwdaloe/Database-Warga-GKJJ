# Portal `my.gkjjakarta.org` — Rencana Tahap A (tanpa login, desain sederhana)

Disusun 13 Des 2026 dari lembar kerangka halaman portal (3 peran: Tanpa Akun, Simpatisan, Warga GKJ) yang dicocokkan dengan kondisi portal v0.2.0 (kegiatan v0.13.0).
Tujuan Tahap A: **portal mengikuti struktur lembar untuk pengunjung tanpa akun, dengan desain yang sama dengan sekarang, siap diuji coba** oleh pengurus dan sebagian jemaat.

## 1. Prinsip
1. **Tanpa login, tanpa data pribadi, tanpa berkas besar.** Semua isi baru berupa teks, tautan https, atau tombol WhatsApp ke nomor gereja.
2. **Desain sederhana:** pakai komponen yang sudah ada (`Kartu`, `Lencana`, tab bawah, warna dan font sekarang). Tidak ada gambar baru, tidak ada tema baru. Tiap ketukan minimal 44 px. Tampilan utama tetap ponsel.
3. **Isi diatur admin lewat menu Info Portal yang sudah ada.** Tanpa migrasi database: semuanya tambahan kunci di tabel `pengaturan` (key-value). Ubah isi tidak perlu deploy ulang.
4. **Bagian kosong tidak tampil.** Nomor WA belum diisi → tab "Hubungi" hilang; tautan tata ibadah kosong → tombolnya tidak ada. Aman diuji bertahap.
5. **Tidak ada formulir yang menyimpan data warga.** Permohonan doa, diakonia, dan konseling hanya membuka WhatsApp dengan pesan awal yang generik. Nama dan keadaan pribadi diketik pengunjung sendiri di WhatsApp, bukan di server kita.

## 2. Peta lembar → Tahap A

| Baris lembar | Keputusan | Tahap |
|---|---|---|
| Logo, Profile → Daftar/Login | Sudah ada (tombol **Masuk**). Kartu profil dan "Aktivitas Saya" menunggu login terpadu | A (ada) / C |
| Search | Belum | B |
| Menu hamburger (Tentang GKJ, Komunitas dan Pelayanan, Pengumuman, Karir) | Tidak dibuat hamburger. **Tentang GKJ** dan semua halaman info diakses lewat halaman Layanan dan footer. Tiga lainnya menunggu konten | A / B |
| Banner Info Terkini | **Banner teks + tautan** (tanpa gambar), tayang sampai tanggal tertentu | A7 |
| Quick Akses: Permohonan Doa, Diakonia, Konseling | **Kartu layanan + tombol WhatsApp** (pesan awal generik) | A5 |
| Semua Layanan: Pendampingan, Pelayanan Gerejawi (Baptis, Pemberkatan Pernikahan) | **Halaman Layanan**, tombol WA per layanan dan tautan ke halaman info prosedur bila ada | A5 |
| Semua Layanan: Administrasi dan Pendataan (khusus warga) | Baris informatif "Untuk warga GKJ, masuk dahulu" + tombol Masuk. Isinya menunggu login | A5 / C |
| Jadwal Ibadah Minggu Ini: tanggal, jam, siaran | **Sudah ada** | — |
| Judul ibadah (mis. tema/ minggu liturgi) | Sudah ada sebagai penanda kalender dan chip warna liturgi | — |
| Tata Ibadah, Warta Gereja | **Dua tombol tautan** dari pengaturan (satu tautan, diganti admin tiap pekan). Kosong = tidak tampil. Lihat keputusan 1 | A6 |
| Lihat Semua → halaman Ibadah | Halaman **Ibadah** (tab bawah) | A2 |
| Kegiatan Terdekat: 3 kartu + jenis (Umum, Kategorial, Khusus Warga) | Sudah ada (kartu geser). **Tambah label jenis**: "Terbuka untuk umum" atau "Kategorial · <unit>". "Khusus Warga GKJ" menunggu login | A4 |
| Bertumbuh Dalam Iman (Renungan, Khotbah, Artikel, "Dilah") | Belum | B |
| Komisi dan Pelayanan | Belum | B |
| Footer: alamat, telepon, HP, email, media sosial | **Footer baru** dari pengaturan (alamat sudah ada) | A3 |
| Bottom nav: Home, Ibadah, Kegiatan, Layanan, Call Center WA | **Diganti sesuai lembar** (lihat 3.1) | A1 |

## 3. Rancangan

### 3.1 Navigasi bawah (A1)
`Beranda · Ibadah · Kegiatan · Layanan · Hubungi`

| Tab | Tujuan | Catatan |
|---|---|---|
| Beranda | `/` | Tetap |
| Ibadah | `/ibadah` | Jadwal dengan penyaring ibadah (umum + kategorial), tombol siaran, tata ibadah, lokasi |
| Kegiatan | `/kegiatan` | Jadwal kegiatan + pintasan "Kalender gerejawi" di bagian atas |
| Layanan | `/layanan` | Kartu layanan dan tautan ke halaman Info |
| Hubungi | `https://wa.me/<nomor>` (tab baru) | Hanya tampil bila nomor WA terisi |

- `/jadwal` dan `/kalender` **tetap hidup** (tautan lama, ICS, dan pintasan di beranda tidak rusak). `/jadwal?f=ibadah` dan `?f=kegiatan` dialihkan ke `/ibadah` dan `/kegiatan`.
- Info Gereja dipindah ke Layanan (bagian "Informasi gereja") dan footer; tidak lagi di tab bawah.
- Status aktif tab ditentukan dari alamat (tanpa `useSearchParams`) sehingga tetap kebal terhadap cache.

### 3.2 Kartu dan label jenis kegiatan (A4)
- Tanpa perubahan API: `unit` sudah ada di data publik.
- Aturan label: kegiatan dengan `unit` → chip biru "Kategorial · SINGKATAN"; tanpa unit → chip abu "Terbuka untuk umum". Ibadah umum tidak diberi chip.
- Visibilitas `MASUK` ("Khusus Warga GKJ") tidak ditampilkan di Tahap A karena endpoint publik hanya mengirim yang Publik.

### 3.3 Halaman Layanan (A5)
Isi **tetap di kode** (daftar kecil; berubah jarang). Tiap kartu: ikon, judul, satu kalimat, tombol "Hubungi via WhatsApp", dan bila ada, "Baca prosedur" ke halaman info.

| Kartu | Pesan awal WhatsApp | Prosedur |
|---|---|---|
| Permohonan Doa | "Shalom, saya ingin menyampaikan permohonan doa." | — |
| Diakonia dan Kepedulian | "Shalom, saya ingin bertanya tentang layanan diakonia." | — |
| Konseling dan Pastoral | "Shalom, saya ingin bertemu pendeta/konselor." | — |
| Sakramen Baptis | "Shalom, saya ingin bertanya tentang sakramen baptis." | halaman info `sakramen-baptis` bila diterbitkan |
| Pemberkatan Pernikahan | "Shalom, saya ingin bertanya tentang peneguhan pernikahan." | `peneguhan-pernikahan` (sudah ada) |

Di bawahnya: **Informasi gereja** (daftar halaman info terbit), **Untuk warga GKJ** (pengajuan kegiatan, pendataan: "masuk dahulu" + tombol Masuk), dan teks kecil "Kami tidak menyimpan pesan Anda di situs ini".
Pesan doa sengaja tidak menanyakan nama atau penyakit; pengunjung menulisnya sendiri bila mau.

### 3.4 Footer (A3)
Logo, alamat, telepon, nomor HP/WA, email, tautan media sosial (Instagram, YouTube, Facebook). Setiap baris tampil hanya bila diisi. Telepon dan email memakai `tel:` dan `mailto:`. Hanya kontak **lembaga**, bukan perorangan.

### 3.5 Tata Ibadah, Warta, dan Banner (A6, A7)
- **A6:** dua kolom pengaturan: tautan Tata Ibadah dan tautan Warta (https). Tampil sebagai tombol di kartu Ibadah Berikutnya dan di halaman Ibadah. Admin mengganti tautannya tiap pekan. Server tidak menyimpan berkas. Peringatan di formulir: tautan akan dapat dibuka siapa pun, jadi jangan menautkan berkas berisi data pribadi.
- **A7:** satu banner: judul, tautan (opsional), tampil sampai tanggal. Letak: atas beranda, bentuk teks di kartu berwarna. Kosong atau kedaluwarsa = hilang.

### 3.6 Pengaturan baru (tabel `pengaturan`, tanpa migrasi)
`portal_wa`, `portal_telepon`, `portal_email`, `portal_instagram`, `portal_youtube`, `portal_facebook`, `portal_tata_ibadah_url`, `portal_warta_url`, `portal_banner_judul`, `portal_banner_url`, `portal_banner_sampai`.
Validasi di API: URL hanya https (fungsi `urlHttpsAman` yang sudah ada); nomor WA dinormalkan ke format internasional tanpa tanda (`08…` → `628…`, hanya angka, panjang wajar); email format dasar; banner kedaluwarsa tidak dikirim. Semua lewat daftar putih di `GET /api/publik/info` yang sama (cache 60 detik), dan ditampilkan di formulir **Info Portal** yang sudah ada dalam bagian-bagian: Siaran dan lokasi · Kontak · Media sosial · Tata ibadah dan warta · Banner.

## 4. Urutan kerja dan perkiraan

| # | Pekerjaan | Ukuran | Catatan |
|---|---|---|---|
| A0 | **v0.13.1**: default **Internal** untuk entri manual (kegiatan berjam dan penanda) | S | Menunggu persetujuan; sebaiknya didahulukan agar uji coba tidak membocorkan rapat |
| A1 | Pengaturan baru: API (validasi, daftar putih publik, tes) + formulir Info Portal | M | Kegiatan v0.14.0 |
| A2 | Portal: rute `/ibadah`, `/kegiatan`, pengalihan `/jadwal`, tab bawah baru | M | Portal v0.3.0 |
| A3 | Footer + tombol Hubungi (WA) | S | |
| A4 | Label jenis kegiatan | S | |
| A5 | Halaman Layanan | M | Teks layanan perlu Anda tinjau |
| A6 | Tombol Tata Ibadah dan Warta | S | |
| A7 | Banner | S | Boleh ditunda bila ingin lebih ringkas |
| A8 | Tes, build, panduan admin, rilis `rilis.ts`, dokumen deploy, memory | S | |

Seluruhnya satu rilis: **kegiatan v0.14.0 + portal v0.3.0**. Tidak ada `db push` dan tidak ada perubahan Nginx. Deploy memakai `3-deploy-kegiatan.sh` lalu `4-deploy-portal.sh` seperti kemarin (memori VPS cukup: available ±2,5 GB, build portal ±580 MB).

## 5. Cara uji coba
1. **Lokal dulu** dengan salinan database produksi (`gkjj_kegiatan_prod`), dicoba di ponsel lewat jaringan yang sama.
2. **Produksi tetap `noindex`.** Tautan dibagikan hanya ke pengurus dan beberapa jemaat penguji. Isi nomor WA dan kontak lembaga yang benar sebelum dibagikan.
3. **Daftar periksa uji:**
   - 5 tab bawah bekerja dan tab aktif benar; tab Hubungi membuka WhatsApp dengan nomor gereja
   - tiap kartu Layanan membuka WhatsApp dengan pesan yang benar
   - label jenis kegiatan benar untuk kegiatan umum dan kategorial
   - bagian yang kosong tidak muncul (coba kosongkan satu per satu)
   - banner hilang setelah tanggal berakhir
   - tautan lama `/jadwal` dan `/kalender` masih bekerja
   - tidak ada data pribadi di halaman mana pun, dan tautan hanya https
4. **Ukuran keberhasilan trial:** penguji dapat menemukan jam ibadah berikutnya, tautan siaran, cara menghubungi gereja, dan prosedur pernikahan dalam kurang dari satu menit tanpa bantuan.

## 6. Di luar Tahap A (ditunda)
- **B (konten):** Search, Renungan, Khotbah, Artikel, Pengumuman, Karir, Komisi dan Pelayanan, banner bergambar. Butuh menu admin "Konten Portal" dan keputusan pemilik konten.
- **C (login):** profil, "Aktivitas Saya", peran Simpatisan dan Warga, kegiatan "Khusus Warga GKJ", tautan pengajuan kegiatan, KWD, dan survei sesuai peran. Bergantung pada login terpadu antar subdomain (`PLATFORM.md` P1).
- **Tidak akan dibuat:** formulir yang menyimpan permohonan doa, diakonia, atau konseling di server (data sensitif), dan pokok doa warga sakit di halaman publik.

## 7. Keputusan yang masih diperlukan
1. **Tata Ibadah dan Warta:** apakah tautannya boleh mengarah ke berkas di Drive yang dapat dibuka siapa pun? Bila tidak, biarkan kolomnya kosong dan tombolnya tidak akan tampil. Ini bertentangan dengan keputusan "warta penuh tidak publik", jadi kolom sengaja disiapkan tetapi tidak aktif sampai Anda mengisinya.
2. **Nomor WhatsApp gereja** (nomor lembaga, bukan pribadi), telepon kantor, email, dan akun media sosial untuk footer.
3. **Teks kartu Layanan** (lima di atas): tinjau dan koreksi kalimatnya.
4. **"Dilah"** pada lembar: nama bagian apa? (Tahap B.)
5. **A0/v0.13.1** dan keputusan **Muker**: lanjut atau ditunda.
