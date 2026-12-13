# Analisa: Kegiatan Unggulan dan kesiapan data untuk my.gkjjakarta.org

*Disusun 5 Des 2026. Status: **analisa, belum dikerjakan**. A3 (penggabungan ibadah, penyesuaian hari raya) disimpan untuk pengembangan berikutnya. Rujukan: `docs/RENCANA_PORTAL_JEMAAT.md`, `docs/desain-portal/`, `docs/ANALISA_AGENDA_JEMAAT.md`, `docs/kegiatan/ANALISA_KALENDER_RUANGAN.md`.*

## Bagian 1. Flag "Unggulan"

### Kebutuhan
Kegiatan dapat ditandai **unggulan** lewat kotak centang. Di daftar kegiatan tampil ikon bintang dengan teks "Unggulan".

### Temuan dari kode
- "Daftar kegiatan" di aplikasi adalah menu **Kegiatan** (`/program`, model `ProgramKerja`, yaitu kegiatan dalam RKA). Layar Jadwal dan Kalender memakai model lain (`Pelaksanaan`, `PenandaKalender`) dan belum terhubung ke `ProgramKerja`.
- Setelah tahun berstatus **DITETAPKAN**, semua perubahan kegiatan dikunci (`bolehUbahProgram`). Pada tahap MUKER hanya admin dan sekretariat yang boleh mengubah. Jadi flag tidak boleh ikut aturan ubah-isi, karena flag ini justru ditentukan **sesudah** muker.
- `ProgramVersi` menyimpan potret Usulan/Rumusan/Disetujui. Flag tidak masuk potret karena bukan bagian dari isi usulan.

### Usulan rancangan
| Aspek | Usulan |
|---|---|
| Data | Di `ProgramKerja`: `unggulan Boolean @default(false)`, `unggulanOleh Int?`, `unggulanPada DateTime?`. Kolom berdefault di tabel berisi aman untuk `db push` (beda dengan constraint unik) |
| Endpoint | `PUT /api/program/:id/unggulan {unggulan:boolean}` terpisah dari simpan isi, sehingga tetap bisa dipakai saat tahun DITETAPKAN. Tercatat di `LogAudit` |
| Siapa | Admin, sekretariat, kepala kantor. Pengurus UPK dan koordinator bidang hanya melihat. (Perlu konfirmasi, lihat pertanyaan 1) |
| Formulir | Kotak centang "Tandai sebagai kegiatan unggulan" di halaman detail kegiatan, tampil hanya untuk peran yang berhak. Tidak ditaruh di wizard pengajuan UPK |
| Daftar | Ikon bintang berisi + teks "Unggulan" (lencana kuning/amber, tidak hanya warna). Filter "Unggulan saja" dan urutan unggulan lebih dulu (opsional) |
| Dashboard | Jumlah kegiatan unggulan dan porsi RAB-nya terhadap total (angka kecil, bukan layar baru) |
| Tes dan rilis | Tes izin peran, tes tetap bisa saat DITETAPKAN, tes tidak masuk `ProgramVersi`. Rilis **v0.12.0** (entri `rilis.ts`, versi dua `package.json`, panduan admin) |

Ukuran: S (sekitar 1 hari). Tidak menyentuh tabel RKA selain satu kolom.

### Hubungan ke portal
Unggulan adalah **penonjolan**, bukan izin tayang. Kegiatan RKA memuat anggaran dan evaluasi internal, jadi tidak otomatis publik. Usul: di portal, bagian "Kegiatan Unggulan" hanya memuat kegiatan yang (a) unggulan dan (b) punya pelaksanaan bertanggal yang ditandai **Publik** (bagian 2). Dengan begitu bintang di aplikasi dan sorotan di portal memakai satu sumber, tetapi tayang tetap keputusan terpisah.

## Bagian 2. Desain portal `my` dan data yang sudah ada

Layar desain: Beranda (HP dan desktop), Menu samping, Temui Pendeta, Saya.

| Bagian di desain | Data di kegiatan.* | Status | Yang perlu disiapkan |
|---|---|---|---|
| **Ibadah Minggu Ini** (06.30 / 09.00 / 17.00, lokasi) | `Pelaksanaan` (jam, ruangan, status) dari jadwal rutin; 364 baris 2027 | **Ada** | Endpoint publik; nama tampil ("Ibadah Utama" di desain vs "Ibadah Siang" di data, perlu satu istilah); pembatalan tampil sebagai "Ditiadakan" |
| Kebaktian kategorial (Anak, Pra Remaja, Remaja, Pemuda) | `Pelaksanaan` jenis IBADAH_KATEGORIAL | **Ada** | Hanya perlu disaring ke publik |
| Lokasi "GKJ Jakarta - Rawamangun", tombol Maps | `Ruangan` (nama, lokasi gedung/lantai) | **Sebagian** | Alamat gereja dan tautan Maps (pengaturan institusi); ruangan tidak punya tautan peta |
| Ikuti Online, Tata Ibadah, Warta Gereja | Tidak ada | **Belum** | Pengaturan portal (tautan siaran, tata ibadah, warta). Masuk `portal_pengaturan` pada rencana portal, bukan di kegiatan.* |
| **Kegiatan Mendatang** (tanggal, jam, tempat) | `Pelaksanaan` manual (berjam, ruangan/tempat luar, unit) dan `KegiatanJadwal` (tanggal saja) | **Sebagian** | `KegiatanJadwal` tidak punya jam dan tidak terhubung ke `Pelaksanaan`. Perlu penghubung kegiatan RKA ke pelaksanaan berjam (`programId` opsional di `Pelaksanaan`) |
| **Kegiatan Unggulan** (baru, dari Bagian 1) | Flag `unggulan` di `ProgramKerja` | **Belum** | Bagian 1 + penghubung di atas supaya bintang bisa sampai ke tanggal dan jam |
| **Kegiatan dan Kalender** (menu) | `PenandaKalender`, warna liturgi, `TemaBulan` | **Ada** | Kolom `visibilitas` agar penanda internal tidak ikut tayang; unduhan ICS |
| Detail kegiatan: penyelenggara | `Unit.nama/singkatan` | **Ada** | - |
| Detail: deskripsi | `ProgramKerja.tujuan/latarBelakang` bersifat internal | **Belum aman** | Kolom `deskripsiPublik` terpisah, diisi sengaja |
| Detail: PIC dan WhatsApp | `picNama`, `picWhatsapp` | **Ada tapi pribadi** | Hanya tayang bila `picTampilPublik` dicentang; bila tidak, pakai WA Center |
| Komunitas dan UPK | `Unit` (+ bidang) | **Sebagian** | Deskripsi dan kontak publik per unit belum ada |
| Temui Pendeta, Renungan, Artikel, Layanan, Doa, Konseling | Bukan data kegiatan | **Di luar** | Tabel `portal_*` pada `RENCANA_PORTAL_JEMAAT.md` (Sprint 15-16) |
| Saya / Masuk Warga | Akun kegiatan hanya untuk pengurus | **Di luar** | Tombol ke `jemaat.../login` (keputusan D3, belum ada SSO) |

**Tidak boleh keluar ke publik** (daftar putih akan mengunci ini lewat tes): RAB, pagu, sumber dana, indikator, evaluasi, status pengajuan, catatan internal, jumlah hadir, persembahan, petugas, akun dan username, nomor WhatsApp pribadi tanpa persetujuan.

### Titik keputusan arsitektur
`RENCANA_PORTAL_JEMAAT.md` (D6) menaruh API publik di `api` (jemaat, :4000, DB warga). Data kalender, jadwal, dan unggulan hidup di **`kegiatan-api` (DB `gkjj_kegiatan`, :4200)**. Usul: `kegiatan-api` menyediakan endpoint **publik baca-saja** `GET /api/publik/...`, portal (SSR, :3100) membacanya lewat `127.0.0.1:4200`, dan konten `portal_*` (pendeta, renungan) tetap di `api`. Portal menggabungkan keduanya di server. Alasannya: tidak menyalin data antar dua database dan tidak ada sinkronisasi. Konsekuensi: D6 pada rencana portal perlu diperbarui.

Endpoint publik yang dibutuhkan:
- `GET /api/publik/beranda`: ibadah minggu ini, 3 kegiatan terdekat, unggulan terdekat
- `GET /api/publik/jadwal?dari&sampai` dan `GET /api/publik/kegiatan/:id`
- `GET /api/publik/kalender?tahun` (penanda publik + tema bulan)
- `GET /api/publik/kalender.ics` (langganan Google/iPhone Calendar)
Syarat: tanpa token, daftar putih field, tes yang mengunci field, batas laju dan cache singkat, status Dibatalkan tetap tampil, `visibilitas` Publik saja.

### Kekurangan data (ringkas)
1. `visibilitas` (Publik / Masuk / Internal) di `Pelaksanaan` dan `PenandaKalender`. Ibadah rutin bawaan Publik, rapat dan pengurus Internal.
2. Penghubung `Pelaksanaan.programId` (opsional) supaya kegiatan RKA, jam, dan ruangan menyatu.
3. `deskripsiPublik` dan `picTampilPublik`.
4. Alamat dan tautan Maps institusi, serta tautan siaran, tata ibadah, dan warta (pengaturan).
5. Istilah ibadah (Siang atau Utama) dan nama tampil unit.

## Fase usulan
| Fase | Isi | Versi | Ukuran |
|---|---|---|---|
| U1 | Flag Unggulan (Bagian 1) | kegiatan v0.12.0 | S |
| U2 | `visibilitas`, `programId`, `deskripsiPublik`, `picTampilPublik`; formulir dan panduan | v0.13.0 | M |
| P1 | Endpoint publik di `kegiatan-api` + `apps/portal` (Sprint 14) membaca data nyata: Beranda, ibadah, kegiatan, unggulan, kalender | portal | M-L |
| P2 | ICS, tombol bagikan WhatsApp, pratinjau OG, tampilan bulan | portal | M |
| A3 | Penggabungan ibadah dan penyesuaian hari raya | (disimpan) | M |

Urutan yang disarankan: U1, lalu U2, lalu P1. U1 berdiri sendiri dan tidak menunggu portal.

## Pertanyaan terbuka
1. **Siapa yang boleh menandai Unggulan?** Usul: admin, sekretariat, kepala kantor. Apakah majelis atau ministerium juga?
2. **Apakah bintang berlaku juga untuk kegiatan di layar Jadwal dan Kalender**, atau cukup di daftar Kegiatan (RKA)? Usul: cukup di RKA, dan sampai ke jadwal lewat penghubung `programId`.
3. **Batas jumlah unggulan** (mis. maksimal 10 per tahun) agar sorotan tetap bermakna, atau bebas?
4. **Unggulan otomatis publik atau tidak?** Usul: tidak; tayang memerlukan visibilitas Publik.
5. Default `visibilitas` untuk penanda kalender 2027 yang sudah ada (usul: Publik, kecuali yang bertanda internal) dan perlakuan tanggal **tentatif** di publik (tampil dengan label, atau disembunyikan).
6. Istilah ibadah 09.00 untuk publik: "Ibadah Siang" atau "Ibadah Utama"?
7. Tautan siaran, tata ibadah, warta, alamat, dan Maps: siapa yang mengisi, dan di mana (pengaturan portal atau Master kegiatan)?
8. Boleh API publik berada di `kegiatan-api` (usulan), atau tetap semua lewat `api` jemaat?
