# Changelog — PM Log
<!-- Dikelola otomatis oleh PM Agent. Jangan edit manual. -->

---

## [2026-11-30 07:16 WIB] — Maintenance 2026-11-10..2026-11-29: Kegiatan v0.4.1–v0.8.0 (backfill) | ✅ ON TRACK, produksi di v0.8.0

**Project**: Database Warga GKJJ (`kegiatan.gkjjakarta.org`)  
**Reviewed**: Senin, 30 Nov 2026 pukul 07:16 WIB (hari muker)  
**Reviewed by**: Claude Code PM Agent (backfill; entri ini menggantikan celah v0.4.1–v0.8.0)

### 📊 Ringkasan
- **Commit sejak entri terakhir**: 13 di luar `feat(sprint-N)` (dua di antaranya milik v0.4.0 yang sudah tercatat); 0 commit fix murni, 1 `chore: npm audit fix`. Total repo: 153 commit.
- **Tes**: API 327 → 348, web 59 → 72, semua lulus (API diverifikasi ulang hari ini).
- **Status produksi**: v0.4.0 (pagu bidang, siklus) dan seterusnya sudah live; v0.8.0 (`5106c76`) dikonfirmasi berjalan. Commit `74755c2` hanya dokumen dan tes, tanpa deploy. Catatan "belum dideploy / tidak di-commit" pada entri v0.4.0 di bawah sudah usang.

### ✅ Done Since Last Review
- **v0.4.1 (`e276dd0`)**: istilah "program" menjadi "kegiatan", butir jadwal menjadi "aktivitas".
- **v0.5.0 (`17c7ed5`, 14 Nov)**: kirim akses lewat WhatsApp (`wa.me`, tanpa Business API), edit/kosongkan nomor WhatsApp akun, pesan pengingat tanpa password untuk akun yang sudah ganti password. Tanggal pra-muker 23 Nov dan muker 30 Nov dikonfirmasi (`855cdd0`).
- **v0.5.1 (16 Nov)**: menu Panduan publik (`/panduan`) untuk semua peran, tombol Kirim masukan ke WhatsApp pusat bantuan. **v0.5.2**: perbaikan istilah "Aktivitas 1, 2, …" pada pesan kelengkapan (`03b0744`).
- **v0.6.0 (`da48329`, 28 Nov)**: hapus akun (soft delete lewat `dihapus_pada`, username dan posisi pengurus dibebaskan, audit `HAPUS_AKUN`), ubah nama dan username. **v0.6.1 (`3f3ebb2`)**: Panduan admin disesuaikan.
- **Pemeliharaan dependensi (`03cce4a`)**: `npm audit fix` tanpa `--force` (body-parser, follow-redirects, nodemailer, qs).
- **v0.7.0 (`df3ef87`, 29 Nov)**: ikon lihat password, minta reset lewat WhatsApp di halaman masuk, password baru lebih ketat (min 10, bukan username/kata umum/pola mudah), sesi lama dicabut saat password berubah (kolom `password_berubah_pada`).
- **v0.8.0 (`5106c76`, 29 Nov)**: dashboard keselarasan visi-misi, RAB dibagi rata (total 100%), bar proporsi, penanda celah, ringkasan sebaran, judul cakupan.
- **Dokumen (`74755c2`)**: README, LANJUTAN, Panduan Admin sampai v0.8.0; retro 29 Nov; dua tes akun terhapus ditolak.
- **Skema**: dua kolom nullable baru (`dihapus_pada`, `password_berubah_pada`); aman untuk `db push` tanpa SQL manual.

### ⚠️ Blockers & Risks
| Severity | Item | Sprint Terdampak |
|----------|------|-----------------|
| HIGH | CHANGELOG tertinggal 7 rilis dari produksi (pola terulang: pekerjaan di luar `/sprint` tidak memicu `/pm`); backfill ini menutupnya, tetapi belum ada pemicu otomatis | Semua rilis berikutnya |
| MED | Sisa kerentanan dependensi produksi (effect via prisma 7, uuid via exceljs, zod major, postcss) butuh `--force`; ditunda sampai setelah muker | Jendela dependensi pasca-muker |
| MED | Belum ada penguncian login per akun dan CSP (hanya batas per IP, 20 gagal/15 menit, sementara banyak pengurus berbagi IP wifi gereja) | Rilis keamanan berikutnya |
| LOW | `AGENTS.md`, `.claude/skills/`, `docs/ANALISA_AGENDA_JEMAAT.md` belum di-commit dan belum diputuskan (commit atau `.gitignore`) | n/a |
| LOW | Keputusan dari revisi alur anggaran (butir A/C) dan prioritas menu agenda portal my masih menunggu jawaban | K5 / agenda |

### 💡 Rekomendasi PM
1. Pasang pengait ringan: setiap rilis Kegiatan (entri `rilis.ts`) diikuti satu baris CHANGELOG pada commit yang sama, atau jalankan `/pm` tiap akhir hari kerja yang ada rilisnya.
2. Setelah muker 30 Nov selesai, buka jendela dependensi (Next, Prisma, zod) dan satu rilis keamanan (penguncian login per akun, CSP) dengan jadwal deploy sepi.
3. Putuskan nasib berkas yang belum di-commit; evaluasi pasca-muker atas fitur yang masih tertunda (Rumusan vs Disetujui, realokasi, "Kunci dan tetapkan").

### 🏃 Next Sprint
Pasca-muker: rilis keamanan + jendela dependensi; K5 (alur anggaran 2027 lanjutan) sesuai hasil muker.

---


## [2026-11-10 WIB] — Kegiatan v0.4.0 (Sprint K4): pagu bidang, dana Gereja, tahap pra-muker | ✅ DONE di lokal, belum dideploy

**Project**: Database Warga GKJJ (`kegiatan.gkjjakarta.org`). Rujukan keputusan: `docs/kegiatan/REVISI_ALUR_ANGGARAN_2027.md`.

- **Pagu**: tabel `pagu_bidang` (batas keras dana Gereja bidang berisi UPK); `pagu_unit` kini alokasi indikatif per UPK (panduan) dan pagu per pos untuk Penatalayanan, Ministerium, Kemajelisan. `tahun_anggaran.proyeksi_kas_jemaat`. Endpoint `PUT /master/pagu-bidang`; `PUT /master/pagu` mencatat nilai lama dan baru di audit.
- **Siklus**: `StatusPengajuan` menjadi BELUM_DIBUKA, DIBUKA, DITUTUP, PRA_MUKER, MUKER, DITETAPKAN. Pra-muker: ketua bidang (bidangnya) dan admin/sekretariat mengubah program berstatus apa pun, pengurus UPK tidak; muker: hanya admin/sekretariat; ditetapkan: dikunci, hanya admin yang dapat membuka kembali. Alokasi UPK oleh ketua bidang hanya pada PRA_MUKER.
- **Potret Usulan**: masuk PRA_MUKER memotret program DIAJUKAN ke `program_versi` (tahap USULAN); tidak pernah menimpa potret yang ada.
- **Dashboard**: pagu dibandingkan dengan dana Gereja; klasifikasi Mandiri penuh / Campuran / Bergantung Kas Jemaat; rincian swadaya, penggalangan, donasi; baris per bidang (pagu bidang, dialokasikan, tersedia); selisih terhadap proyeksi Kas Jemaat (hanya peran yang melihat seluruh pagu).
- **Web**: halaman Alokasi (ketua bidang), tahap siklus dan proyeksi di Master > Tahun, pagu bidang di Struktur & anggaran, `izin` dihitung server untuk tombol di formulir program, banner tiap tahap.
- **Uji**: API 327, web 59 lulus. Diverifikasi di browser pada 390 px (ketua bidang, pengurus UPK, Penatua, admin): tanpa scroll horizontal dan tanpa galat konsol; alur data lewat API (potret Usulan, hak per peran, audit).
- **Belum**: Rumusan dan Disetujui berdampingan, riwayat revisi beralasan, realokasi, kolaborasi antar-unit dengan persetujuan mitra, "Kunci dan tetapkan" (K5, sebelum muker 23 Nov).
- **Deploy**: butuh `deploy/sql/k4-pagu-bidang-siklus.sql` manual lebih dulu (ALTER TYPE), cadangan database, jadwal sepi, dan konfirmasi Daru. Tidak di-commit.

---


## [2026-10-27 WIB] — Kegiatan v0.3.0: pemberitahuan saat aplikasi diperbarui | ✅ DONE di lokal, belum dideploy

**Project**: Database Warga GKJJ (`kegiatan.gkjjakarta.org`)

- **Bar pemberitahuan** di semua halaman (termasuk halaman masuk), meniru `UpdateBanner` aplikasi jemaat: kuning "Aplikasi sedang diperbarui. Simpan pekerjaan Anda… muat ulang halaman" selama deploy; biru "Versi baru tersedia" + tombol Muat ulang setelah deploy (commit di server ≠ commit tertanam di bundle) atau saat file JS lama gagal dimuat. Polling 60 detik dan saat tab aktif kembali; gagal fetch tidak menampilkan apa pun; header sticky turun di bawah bar.
- API: `GET /api/versi` menambah `pemeliharaan {aktif, pesan}` dari penanda `.deploy/kegiatan-maintenance` (penanda >30 menit dianggap basi).
- Skrip deploy: menulis penanda sejak awal (dihapus otomatis lewat `trap`, juga bila gagal), menanam `NEXT_PUBLIC_APP_VERSION` ke bundle web, dan menulis `kegiatan-version` SETELAH aplikasi siap, sehingga tab lama melihat urutan "diperbarui" → "versi baru" dan Muat ulang tidak mendapat 502.
- Tes: API 282, web 55; mutation check 2 dari 2 tertangkap. Dicoba di browser HP 390 px: bar tampil di login dan aplikasi, header tidak tertimpa, bar hilang sendiri ±60 detik setelah penanda dihapus.
- **Catatan pemasangan**: berlaku penuh mulai deploy BERIKUTNYA. Deploy yang memasang v0.3.0 sendiri berjalan dengan skrip lama (bash membaca skrip sebelum `git pull`), dan tab yang sudah terbuka belum memuat kode bar ini; pengguna melihat bar mulai setelah memuat ulang sekali.

---

## [2026-10-27 WIB] — Kegiatan v0.2.0: logo, versi aplikasi, bantuan WhatsApp, batas login | ✅ DONE, dideploy ke produksi (`97fb897`)

**Project**: Database Warga GKJJ (`kegiatan.gkjjakarta.org`)

- **Batas login**: hanya login gagal yang dihitung (20 per 15 menit per IP, sebelumnya semua login dihitung, 10 per 15 menit); batas global 600 → 3000. Alasan: banyak pengurus berbagi satu IP (wifi gereja).
- **Logo GKJ** (dari `apps/web/public/logo-gkj.jpg`) di halaman masuk dan pojok kiri atas header (dalam lingkaran putih), ikon tab/layar utama.
- **Versi**: `constants/rilis.ts` (catatan rilis terurut, jenis Baru/Pembaruan/Perbaikan), `GET /api/versi` publik (versi, tanggal, commit dari `.deploy/kegiatan-version` yang ditulis skrip deploy), footer + halaman masuk menampilkan versi, halaman publik `/versi` ("Apa yang baru"). Tes menjaga versi rilis = `package.json` API dan web. Versi 0.1.0 dan 0.2.0.
- **Bantuan WhatsApp**: tabel baru `pengaturan` (kunci-nilai), `PUT /master/dukungan`, tab Master "Dukungan" (aktif, nomor, pesan awal dengan `{nama}`/`{unit}`), ikon di kanan atas sebelum tombol keluar; `dukungan` ikut payload `GET /master`.
- **Tes peran baru dan endpoint baru** (menutup blocker HIGH retro): peran LP4WG, Kepala Kantor, Ministerium pada tes akses dan penolakan tulis di seluruh route master; tes `/master/bidang` dan `/master/dukungan`; tes `/api/versi`; tes batas login (gagal dan berhasil). Mutation check 3 dari 3 tertangkap. API 188 → 277, web 27 → 36.
- Dicoba di browser pada lebar HP 390 px: login, header (judul tidak terpotong), versi, tab Dukungan (validasi aktif-tanpa-nomor), tautan WhatsApp berisi nama dan unit akun.
- **Dideploy 27 Okt (`97fb897`)**: `db push` membuat tabel `pengaturan`, seed menambah 3 baris, build lancar, PM2 reload tanpa menyentuh jemaat; `/api/versi` menjawab 0.2.0. `commit` awalnya null karena bash membaca skrip deploy lama sebelum `git pull` (baris penulis `kegiatan-version` belum ada); diisi manual, dan deploy berikutnya menulisnya sendiri. Belum diverifikasi: ikon WhatsApp dan login berbarengan dari satu jaringan di produksi.
- **Pemasangan**: tabel baru saja (`db push` aman), seed menambah 3 baris pengaturan, skrip deploy menulis `kegiatan-version`. Notifikasi (pengumuman + kejadian) ditunda setelah pilot.

---

## [2026-10-27 WIB] — Kegiatan: Struktur & anggaran, peran pengawas, dipasang di produksi | ✅ DONE, dideploy (`58efda4`, skrip `ffc5bd5`)

**Project**: Database Warga GKJJ (`kegiatan.gkjjakarta.org`)

- Layar master **Struktur & anggaran**: unit dikelompokkan per bidang, pindah bidang dari baris unit, pagu per unit, subtotal bidang dan total, tambah bidang; endpoint `POST/PUT /master/bidang`. Pagu bidang = jumlah pagu unitnya.
- Seed: 7 bidang (tambah Ministerium dan Kemajelisan), 14 UPK + 6 pos (Biaya Hidup Pendeta dan Karyawan, Biaya Operasional Kantor, Biaya Pemeliharaan Rumah Tangga, Kesekretariatan, Ministerium, Kemajelisan); Komisi Pemuda memakai nama panjang.
- Peran baru LP4WG, Kepala Kantor, Ministerium (hanya lihat semua unit); Majelis berlabel Penatua; Koordinator berlabel Ketua Bidang. Seed akun contoh (lokal): Ketua/Sekretaris/Bendahara tiap unit, Ketua Bidang, pengawas. `/program/baru` ditolak bagi peran hanya-lihat.
- Diuji di lokal pada lebar HP 390 px (Struktur & anggaran, daftar program, formulir, dashboard; 8 akun): tanpa scroll horizontal; tes API 188, web 27.
- **Dipasang di VPS 27 Okt**: database dan pengguna DB sendiri, `.env`, deploy (`3-deploy-kegiatan.sh`), blok Nginx baru menggantikan landing; `nginx -t` lulus (peringatan `http2` pada `[::]:443` tidak berbahaya); `/health`, login, dan jalur `/api` berfungsi; `jemaat`, `api`, `my`, `majelis` tidak berubah.
- Perbaikan skrip deploy (`ffc5bd5`): pemeriksaan placeholder `.env` mengabaikan baris komentar (komentar templat memuat kata "GANTI" dan menggagalkan deploy).
- Berikutnya: isi master di produksi, pilot satu UPK, buka pengajuan 2 Nov. Titik lanjut: `docs/kegiatan/LANJUTAN.md`.

---

## [2026-10-24 WIB] — Sprint K1: aplikasi Kegiatan (RKA 2027) | ✅ DONE di lokal, belum dipasang di VPS

**Project**: Database Warga GKJJ (produk baru `kegiatan.gkjjakarta.org`)

- Dua aplikasi baru: `apps/kegiatan-api` (:4200, database `gkjj_kegiatan`) dan `apps/kegiatan-web` (:3200). Terpisah dari jemaat (login, JWT, database sendiri). Rencana dan keputusan: `docs/kegiatan/RENCANA_MVP_MUKER_2026.md`, `sprints/sprint_k1.md`.
- Fitur: login per pengguna (password sementara wajib diganti, pengguna dibaca ulang tiap permintaan), master editable (tahun + jendela pengajuan, 14 UPK + 2 pos, pagu = angka 2026, BPH Ketua/Sekretaris/Bendahara dengan nama/WA/email, visi-misi, satuan, kategori biaya), formulir Program Kerja 9 bagian (RAB volume × harga, sumber dana harus sama dengan total, daftar periksa 9 butir), ajukan/tarik/hapus, ringkasan cetak, dashboard pagu vs pengajuan (status Under/Over/Sesuai/**Belum mengajukan**), akun (password acak sekali tampil + tautan WhatsApp), audit log.
- Aturan penting ditegakkan di server: akses per unit (program unit lain = 404), jendela pengajuan, total RAB dan sumber dana dihitung server, kelengkapan diperiksa dari data tersimpan.
- Pemasangan: `deploy/DEPLOY_KEGIATAN.md`, `3-deploy-kegiatan.sh`, `ecosystem.kegiatan.config.cjs`, `nginx-kegiatan.prod.conf` (API di jalur `/api`), `ganti-landing.sh`, `env.kegiatan-api.production`. Tidak menyentuh jemaat.
- Tes: API 188, web 27; mutation check 25 + 8 tertangkap. Dicoba di browser: login, formulir, validasi, ajukan, dashboard, master tahun, akun. **Belum**: tampilan HP 390 px, tarik/hapus di browser, ringkasan cetak, tab master lain, dan semua langkah di VPS.
- Dokumen: panduan pengurus UPK dan admin (`docs/kegiatan/`), brief, rencana MVP. Formulir 2026 (Smartsheet) dibaca langsung dan keterbatasannya diperbaiki (satu baris biaya, total diketik manual, tanpa login, tanpa draft).

---

## [2026-10-24 WIB] — Perbaikan seed untuk Prisma 7 | ✅ DONE, dideploy ke produksi (`10222b3`)

**Project**: Database Warga GKJJ

- Temuan dari log deploy Sprint 13: `prisma/seed-master.ts` (dan `seed.ts`) membuat `new PrismaClient()` tanpa driver adapter, yang gagal sejak upgrade Prisma 7 (23 Okt), dan `2-deploy.sh` menampilkannya sebagai "Seed dilewati (data sudah ada)". Tidak berdampak di produksi (data master sudah ada); akan gagal di database kosong.
- Perbaikan: kedua seed memakai klien bersama `src/utils/prisma.ts`; `seed-master.ts` tidak lagi menelan error (exit code 1 saat gagal); `2-deploy.sh` kini memberi pesan "Seed master GAGAL (BUKAN karena data sudah ada)" saat exit non-0.
- Tes penjaga baru `tests/utils/prismaClient.guard.test.ts`: tidak boleh ada `new PrismaClient(` selain di `utils/prisma.ts`, adapter harus terpasang, seed harus exit 1 saat gagal. Mutation check 4 dari 4 tertangkap (satu regex diperketat setelah lolos).
- **Dideploy 24 Okt (`10222b3`)**: `db push` "already in sync"; langkah seed kini mencetak "already seeded (63 / 6 records), skipping" tanpa error; build dan PM2 normal. Pesan baru di `2-deploy.sh` baru berlaku pada deploy berikutnya (skrip dibaca bash sebelum `git pull`). Temuan: `free -m` menunjukkan total ±3,9 GB; dikonfirmasi user: VPS 3 CPU, 4 GB RAM, 60 GB disk, Ubuntu 24.04 (dokumen lama menyebut 2 GB dan Ubuntu 22.04; `DEPLOY.md`, `docs/PLATFORM.md` bagian 5, dan backlog diperbarui).
- Diuji di database sementara: seed-master (63 kelurahan, 6 komisi) dan seed.ts (3 wilayah, 23 kelompok, 24 user) berhasil di DB kosong, idempoten pada jalan kedua, DB tidak ada → exit 1. API 559 tes.

---

## [2026-10-24 WIB] — Sprint 13: token QR kartu anggota | ✅ DONE, dideploy ke produksi (`241e2da`)

**Project**: Database Warga GKJJ

- QR kartu dan tautan WhatsApp kini `/m/{token}` (token acak per warga di kolom `warga.qr_token`), bukan `/m/{id}` berurutan: menutup celah penelusuran massal data jemaat tanpa login. Rancangan dan penyimpangan: `sprints/sprint_13.md`.
- Token diisi database (`DEFAULT replace(gen_random_uuid()::text,'-','')`): baris lama terisi otomatis dan warga baru dari form/impor/perpindahan juga, tanpa skrip backfill. Perlu PostgreSQL ≥ 13 di produksi. **SQL migrasi dijalankan manual sebelum deploy** (`prisma/migrations/20261024100000_warga_qr_token`): `prisma db push` menolak menambah constraint unik pada tabel berisi (diuji pada 1.183 baris); setelah SQL manual `db push` sinkron.
- `GET /api/public/member/:token`: 404 seragam (token salah, tidak ada, id lama), `no-store`, `noindex`, batas laju 30/menit (id lama 10/menit). Id numerik lama mati kecuali `QR_ALLOW_LEGACY_ID=true` (default mati; nilai selain "true" persis dianggap mati).
- `qrToken` dibuang dari semua respons secara bawaan (`omit` global Prisma), hanya dibaca untuk daftar dan detail warga lalu dibuang lagi untuk peran tanpa akses Kartu (VIEWER/JEMAAT); tidak ada di log aktivitas, audit log, dan log akses (disamarkan `[token]`).
- Baru: `POST /api/warga/:id/qr-token/rotate` (Superadmin, Kepala Kantor, Staf Admin; audit tanpa token) dan tombol **Buat ulang QR** di detail warga.
- Web: halaman publik `/m/[token]` (404 → "Kartu Tidak Tersedia… hubungi gereja"), `lib/kartuUrl.ts`, `lib/kartuCetak.ts` (cetak ID Card dipindah dari halaman agar teruji), tanpa token valid QR tidak dibuat (tidak jatuh ke id).
- Tes: API 496 → 555, web 155 → 172; mutation check 14 (API) + 8 (web) tertangkap; QR di halaman didekode dan cocok dengan token DB.
- **Dideploy 24 Okt (`241e2da`)**: PostgreSQL produksi 16.15; cadangan `pra_qr_20261024_135847.dump`; SQL migrasi manual dulu (1.183 token unik, format benar), lalu `2-deploy.sh prod` (`db push`: "already in sync"). Pasca-deploy: `db:integritas` bersih, `/public/member/123` 404, token valid 200 dengan `no-store` dan `noindex`. Uji browser oleh Daru lolos: QR dipindai dengan kamera HP membuka kartu, `/m/{id}` lama menampilkan "Kartu Tidak Tersedia", tombol Buat ulang QR tampil, tautan WhatsApp memakai token. Belum diverifikasi: klik "Buat ulang QR" di data nyata, cetak ID Card, `/m/kartu` di HP.

---

## [2026-10-24 WIB] — Platform multi-domain: landing, peta platform, revisi portal | ✅ DONE, landing terpasang di VPS produksi

**Project**: Database Warga GKJJ

- Tiga domain baru diarahkan ke VPS produksi: `my` (portal jemaat), `kegiatan` (perencanaan dan pelaporan UPK), `majelis` (notula MPH/MPL). Rencana portal `www.gkjjakarta.org/new` **dibatalkan**, diganti `my.gkjjakarta.org`.
- Baru: `deploy/landing/` (templat HTML + `render.sh`), `deploy/nginx-landing.prod.conf` (3 blok server), `deploy/nginx-snippet-landing-headers.conf`, `deploy/nginx-default.prod.conf` (opsional), `deploy/LANDING_CERTBOT.md` (DNS, Nginx, certbot per domain, penangkap default, rollback). Statis, tanpa PM2.
- Baru: `docs/PLATFORM.md` (peta domain, konvensi nama dan port, struktur target, kapasitas memori VPS, keputusan terbuka SSO/peran/API/kapasitas/QR, cara mengganti landing dengan aplikasi).
- Direvisi: `docs/RENCANA_PORTAL_JEMAAT.md` dan `sprints/sprint_14.md` (tanpa `basePath`, tanpa mode ganda; Q1 WordPress gugur; Sprint 17 mengganti landing `my`). `sprints/sprint_13.md` ditandai ditahan menunggu keputusan QR absensi.
- Pembersihan: direktori kosong `packages/types 2` dihapus (tidak ter-track).
- Diverifikasi: `render.sh` menghasilkan tiga halaman tanpa placeholder tersisa dan lolos pengurai HTML. Dilihat di browser lewat server lokal (mode gelap; kontras tombol utama diperbaiki sesudahnya). **Belum dicek**: mode terang, lebar 390 px, `nginx -t` (Nginx tidak ada di mesin ini), dan seluruh langkah di VPS (belum dijalankan; hanya berkas di repo).
- **Dipasang di VPS (24 Okt, oleh Daru, dipandu langkah per langkah)**: DNS ketiga domain ke `202.155.95.183` tanpa AAAA; `render.sh`, Nginx, tiga sertifikat certbot terpisah (kedaluwarsa 2027-01-22); `certbot renew --dry-run` lolos untuk keenam sertifikat; HTTPS 200 dan `X-Robots-Tag: noindex`, HTTP 301 ke HTTPS; penangkap `default_server` dipasang (akses lewat IP ditolak; `jemaat`, `api`, `klasis` tetap normal). VPS memakai Nginx 1.24 (Ubuntu 24.04), jadi catch-all memakai `ssl_reject_handshake`; `nginx-default.prod.conf` dan `LANDING_CERTBOT.md` disesuaikan. Tidak ada situs `www` di VPS ini (WordPress di tempat lain). Tautan `sites-available/default` dibiarkan sebagai cadangan rollback.
- Tidak ada perubahan kode aplikasi, skema, atau dependensi.

---

## [2026-10-23 WIB] — Status Keanggotaan: Pindah Gereja & Pindah Agama | ✅ DONE, dideploy ke produksi (`111bc3e`)

**Project**: Database Warga GKJJ

- Status baru **Pindah Gereja** (`PINDAH_GEREJA`, ada surat atestasi). **Pindah Keluar** kini berlabel **Pindah Agama**; kode DB `PINDAH_KELUAR` dipertahankan agar tidak ada migrasi data. Keduanya tidak dihitung sebagai anggota aktif (hanya `AKTIF`).
- Perpindahan jenis KELUAR (tervalidasi) kini mengubah status warga menjadi **Pindah Gereja** (sebelumnya Pindah Keluar). Label jenis di modul Perpindahan: "Pindah Gereja (Atestasi)". Teks surat resmi ("Keterangan Pindah Keluar") **belum diubah**, menunggu keputusan gereja.
- **Opsi A**: satu daftar status per aplikasi (`apps/api/src/constants/statusKeanggotaan.ts`, `apps/web/src/lib/statusKeanggotaan.ts`) menggantikan ±12 salinan (form, filter, impor, lencana, peta, kartu, mobile, dashboard). Tes `statusKeanggotaan.sinkron.test.ts` menjaga enum Prisma, daftar API, dan daftar web tetap identik.
- Migrasi: `ALTER TYPE ... ADD VALUE 'PINDAH_GEREJA'` (hanya menambah nilai enum). Data lama **tidak** diubah otomatis; lihat langkah perapihan data di bawah.
- Tes: API 496, web 155; mutation check di 4 titik tertangkap.
- Belum dicek: form Warga (dropdown) dan halaman mobile `/m` di browser; teks surat; data produksi yang berstatus Pindah Keluar (perlu ditinjau, lihat catatan).
- **Catatan data produksi**: warga yang dulu berstatus `PINDAH_KELUAR` lewat alur Perpindahan sebenarnya pindah gereja dengan surat. Setelah deploy, tinjau dan ubah yang bersangkutan ke Pindah Gereja (query peninjauan ada di balasan/serah terima sprint), dengan backup lebih dulu.

---

## [2026-10-23 WIB] — Maintenance (pasca Sprint 12) | ✅ DONE

**Project**: Database Warga GKJJ

- Patch keamanan: `next` 15.5.28, `proxy-addr` 2.0.8, `compression` 1.8.2; critical production 2 → 0
- Syarat Node `>=22`; `multer` dan `@types/multer` dihapus (tidak pernah dipakai)
- `nomorSidi` dihapus dari API, import Excel, dan tipe; kolom `nomor_sidi` di-DROP di produksi (hanya 1 baris terisi, `001`, setelah backup `pg_dump`), lalu field dihapus dari `schema.prisma`
- `QA_STATUS.md` disegarkan (API 313 tes, web 137 tes)
- Dashboard: kartu **Status Keanggotaan** dan **Kualitas & Progres Data** (corong validasi + kelengkapan data anggota aktif) beserta endpoint `/api/dashboard/status-keanggotaan` dan `/kualitas-data`; angka diverifikasi sama dengan hitungan SQL langsung di DB lokal; +12 tes API, +10 tes web. Dideploy ke produksi 23 Okt (`872508c`)
- Dashboard: kartu Total Warga kini punya baris "N aktif & tervalidasi" (`wargaAktifValid` di `/api/dashboard/stats`: dataStatus AKTIF dan statusKeanggotaan AKTIF; total tetap semua yang tercatat). Dideploy (`872508c`)
- Dideploy ke produksi 23 Okt (`bf7aeca`): `/health` ok, `db:integritas` bersih, tanpa perubahan skema/dependensi
- Tes route `logs`, `public`, `dashboard`, `perpindahan` (+69 tes, total API 464, coverage 85,0%): ditemukan dan diperbaiki celah `DELETE /api/logs?days=` (0/negatif menghapus SEMUA log, teks → tanggal tidak valid); kini `days` wajib bilangan bulat ≥ 1 (frontend tidak memakai parameter ini)
- Tes route `wilayah`, `kelompok`, `keluarga` (+82 tes, total API 395): ditemukan dan diperbaiki bug hapus wilayah yang masih punya KK mengembalikan 500 "Terjadi kesalahan server", sekarang 400 dengan pesan jumlah KK (`Error` biasa dengan `status` tidak dikenali error handler; kini `AppError`)
- **Prisma 6.19.3 → 7.10.1** (dideploy, versi `a94f2db`): driver adapter `pg`, generator `prisma-client` (output `apps/api/src/generated`, gitignored), `prisma.config.ts`; audit production 7 → 4. Prisma 7 tidak memuat `.env` otomatis, jadi `dotenv/config` ditambahkan di `index.ts`, seed, dan `cek-integritas`; tes import tidak lagi bergantung pada `.env`. Pasca-deploy: API online, `/health` 200, `db:integritas` bersih (8 KK kosong sudah dihapus admin)

---

## [2026-10-23 WIB] — Sprint 12 | ✅ DONE, dideploy ke produksi (`3d0e4aa`)

**Project**: Database Warga GKJJ
**Commit**: `14636ff`
**Reviewed by**: Claude Code Sprint Agent

### ✅ Selesai
- **Integritas data**: `integritas.service.ts` + `npm run db:integritas` (read-only; exit code 1 bila ada temuan)
- **Dashboard**: `GET /api/dashboard/demografi` + kartu Komposisi Pria/Wanita (hanya AKTIF, jumlah + persen, ikut filter)
- **Keanggotaan**: `tempat_sidi`, `sudah_menikah`, `tanggal_menikah`, `tempat_menikah` + CHECK constraint; Zod, service, profil, import/export Excel, form web
- Verifikasi: type-check API/web lulus; tes API 312, web 137 lulus

### ⚠️ Belum
- Pasca-deploy `db:integritas`: 8 KK kosong perlu dicek dan dihapus manual oleh admin; CHECK constraint `warga_menikah_konsisten_chk` dipasang manual (`db push` tidak membawa CHECK), sudah diverifikasi terpasang di produksi via `pg_constraint` (23 Okt)
- Verifikasi visual sebagian: kartu Demografi dan form Keanggotaan sudah dicek (23 Okt); belum form desktop, detail warga, `/m`
- `nomor_sidi` belum di-DROP
- Audit dependensi 23 Okt: critical production sudah dipatch (`next` 15.5.28, `proxy-addr` 2.0.8, `compression` 1.8.2); sisa 7 temuan production butuh upgrade mayor (Prisma 7, Next 16)

---

## [2026-10-09 WIB] — Maintenance (backfill retroaktif) | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Sabtu, 17 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Dashboard: filter, sebaran, jemaat baru (commit `f0473d2`, dideploy 9 Okt)
- Filter **Wilayah & Kelompok** (`?wilayahId=&kelompokId=`) untuk `/api/dashboard/*` lewat `dashboardScope.ts`; disembunyikan untuk Penatua Kelompok
- Endpoint **sebaran** jemaat per wilayah dan kelompok (kelompok kosong tidak tampil), klik kelompok membuka `/warga?kelompokId=`
- Kartu **Jemaat Baru Dientry** (5 terakhir) dan **Kelompok Aktif** dihitung dinamis dari data kelompok aktif
- Catatan: entry ini ditulis retroaktif; commit asli tidak memuat entry CHANGELOG

---

## [2026-10-07 WIB] — Maintenance | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Rabu, 7 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Perbaikan: KK ganda setelah Kepala Keluarga pindah KK (laporan produksi: Tri Endah Sulantari)
- **Gejala**: satu warga tampil di dua baris Data Keluarga dengan kepala yang sama
- **Akar masalah** (dibuktikan dari `activity_log` produksi): warga Kepala KK dipindah ke KK lain (`LAINNYA` di KK 70), lalu dijadikan Kepala lagi sehingga sistem membuat KK baru (KK 105).
  `kepala_keluarga_id` di KK lama (87, kini kosong) tidak dibersihkan, jadi KK kosong itu masih menunjuk dia sebagai kepala
- **Perbaikan**: `updateWarga` mengosongkan `kepala_keluarga_id` di KK lama (hanya bila warga itu memang kepalanya) saat ia pindah KK, membentuk KK baru, atau tidak lagi berstatus KEPALA;
  edit biasa tidak memakai transaksi tambahan. Data Keluarga memberi lencana **"KK kosong"** pada KK tanpa anggota
- **Tes**: 6 tes baru (`warga.kepala-kk.test.ts`), mutation check (pelepasan dimatikan → 4 gagal); API 293, web 127
- **Data produksi yang sudah terlanjur** tidak diubah oleh perbaikan ini: KK 87 perlu dihapus manual oleh Superadmin/Kepala Kantor, dan posisi Tri Endah (KK 70 vs KK 105) perlu dikonfirmasi staf

### ✅ Pembersihan data produksi (dilakukan manual oleh Daru, 2026-10-07)
- 14 KK kosong dihapus: KLG00008, 28, 33, 34, 36–40, 42–45, 87. Rinciannya: 1 duplikat kasus Tri Endah, 2 tanpa kepala (sisa data uji),
  11 sisa KK batch 5 Okt yang kepalanya sudah dipindah ke KK lain (warga nyata, divalidasi, dientry user 1). Backup `gkjj_prod_20261007_172955.dump` dibuat sebelumnya; query KK kosong setelahnya: 0 baris
- Keputusan staf: Tri Endah tetap Kepala di KK 105

### ✅ Perbaikan UI hapus KK
- Temuan: tombol hapus hanya ada di daftar Data Keluarga (Superadmin/Kepala Kantor); halaman detail KK tidak punya; penolakan server (KK masih punya anggota) dibuang diam-diam sehingga tombol terlihat tidak berfungsi
- `HapusKeluargaModal` dipakai di daftar dan detail: peringatan + tombol nonaktif bila KK masih punya anggota, pesan galat server tampil di modal, kembali ke daftar setelah hapus dari detail
- Tombol **Hapus KK** dan lencana "KK kosong" di halaman detail. 4 tes baru (mutation check: penampil galat dimatikan → 1 gagal); web 131 tes lulus
- Catatan alat uji: Vitest 4 menandai promise tertolak yang dikembalikan `vi.fn` sebagai galat tes walau sudah ditangani komponen; tes jalur galat memakai fungsi biasa

### ⚠️ Blockers Ditemukan
- Perbaikan KK-pindah (78b3660) sudah dideploy; perbaikan UI hapus KK belum dideploy (perubahan tampilan saja, tanpa skema)

---

## [2026-10-06 WIB] — Sprint 11/11 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Selasa, 6 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 11 Selesai: Role Jemaat — Profil Saya, Verifikasi Staf, Catatan Jemaat
- **Role `JEMAAT`** (wajib tertaut ke warga; pembuatan lewat form Pengguna, tidak bisa lewat import Excel). Akun tanpa tautan: 403 fail-closed
- **Pagar global `jemaatGuard`**: banyak route lama hanya memakai `authenticate` tanpa `authorize` (GET `/warga`, `/keluarga`, `/dashboard`, …), sehingga
  role baru akan lolos ke sana walau `authorize(...)` tidak menyebut JEMAAT. Pagar menolak JEMAAT di **semua** route `/api/*` kecuali Profil Saya, Hubungi (GET),
  auth, system, public, dan autocomplete kelurahan. Route baru otomatis tertutup. Tes: 22 jalur ditolak (termasuk route yang belum ada); mutation check (pagar dimatikan → 13 tes gagal)
- **Profil Saya** (`GET/PUT /api/profil-saya`): id warga selalu dari akun login, bukan parameter. Whitelist Zod `.strict()` — nama lengkap, status keanggotaan, sakramen,
  relasi keluarga, `dataStatus`, konsen, koordinat → 400. Field: identitas (nama panggilan, tempat/tanggal lahir, NIK, golongan darah), kontak (telepon, WhatsApp + centang
  tampilkan, email, pendidikan, pekerjaan), alamat (KTP, domisili + centang "berbeda dengan KTP"), catatan jemaat
- **Alamat KK hanya kepala keluarga**: non-kepala 403 dan **tidak ada** field lain di request yang sama yang tertulis; kolom terkunci di UI
- **NIK**: 16 digit, bentrok dengan warga lain ditolak, terenkripsi, dimasker di tampilan (`3171••••••••0001`), tidak ada di audit log; kosong = tidak diubah
- **Verifikasi staf**: setiap perubahan mengembalikan `dataStatus` ke DRAFT (KK ikut), menandai `diubahMandiriAt` (badge "Diubah mandiri oleh jemaat" di Validasi Data), tercatat di
  `audit_log` (nilai lama/baru, `sumber: jemaat`); validasi staf mengosongkan penanda. Validator: Superadmin, Kepala Kantor, Staf Admin
- **Catatan jemaat** terpisah (`catatan_jemaat`, kolom `jenis` CATATAN/KEBUTUHAN/SURVEI siap dikembangkan); tampil bagi staf di Detail Warga; `Warga.catatan` internal tidak tersentuh
- **Web**: halaman Profil Saya 3 tab (mobile-first), sidebar & redirect pasca-login ke Profil Saya, `ProtectedRoute` membatasi JEMAAT, role Jemaat di form Pengguna (wajib pilih warga)
- **Migrasi aditif** (`role_jemaat_catatan`, `warga_diubah_mandiri`; nilai enum baru `JEMAAT`), data lama tidak berubah
- Tes: API 232 → 287 (+55), web 110 → 127 (+17); **mutation check**: hapus field dari `getProfil` → 2 tes gagal; hapus pengecekan kepala keluarga → 1 gagal; hapus field dari helper form → 1 gagal.
  Diverifikasi juga dengan query nyata ke DB lokal (baris uji dibuat lalu dihapus): kepala mengubah profil/KK/catatan, anggota ditolak 403 dan KK tidak berubah

### ⚠️ Blockers Ditemukan Saat Sprint
- UI Profil Saya **belum divalidasi visual di browser** (hanya tes komponen, type-check, build, dan query nyata ke DB lokal)
- Migrasi Sprint 10 dan 11 **belum dijalankan di produksi** (`prisma migrate deploy` — konfirmasi Daru). Nilai enum `JEMAAT` ditambahkan lewat `ALTER TYPE ADD VALUE`
- Aplikasi mobile `/m` tidak disesuaikan untuk JEMAAT; API menolak, dan halaman dialihkan ke Profil Saya (LOW)
- Belum ada alur membuat akun Jemaat massal (hanya satu per satu lewat form Pengguna)

### 🏃 Next Sprint
Belum direncanakan. Kandidat: pembuatan akun Jemaat massal (pilih banyak warga → kirim wa.me berurutan), survei/kebutuhan jemaat (`CatatanJemaat.jenis`), pengingat belum login

---

## [2026-10-06 WIB] — Sprint 10/11 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Selasa, 6 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 10 Selesai: Akun Pengguna dari Warga, Notifikasi WhatsApp (wa.me), Kontak Gereja & Menu Hubungi
- **Skema** (migrasi aditif `20261006010449_notifikasi_akun_kontak_gereja`, tidak mengubah data lama): `Warga.whatsappBolehDitampilkan`, `User.whatsapp`,
  tabel `template_pesan`, `notifikasi_log`, `kontak_gereja` (+ enum jenis: WA Center, Kepala Kantor, Pendeta, Pendeta Emeritus)
- **Pengguna**: pemilih warga mengisi nama/WA/email otomatis (warga yang sudah punya akun tidak bisa dipilih); password kosong → **acak 10 karakter**,
  `mustChangePassword = true`, tampil **sekali** di modal Info Akun; reset password kosong → acak juga. Perbaikan sampingan: form edit sebelumnya tidak
  mengirim `wargaId` sehingga menyimpan = melepas tautan warga; sekarang `wargaId` ikut dikirim
- **Notifikasi**: `POST /users/:id/notifikasi` merender template (Akun Baru / Reset Password) dan membuat tautan **wa.me**; log hanya menyimpan nomor & password
  yang dimasker. Nomor dinormalisasi (`08xx`/`+62` → `628xx`); nomor tidak valid → 400, tidak pernah membuat tautan rusak
- **Pengaturan**: tab **Template Pesan** (edit, pratinjau langsung, validasi placeholder, kembalikan ke bawaan) dan **Kontak Gereja** (WA Center, Kepala Kantor,
  Pendeta & Pendeta Emeritus; masing-masing dapat diaktifkan/dinonaktifkan)
- **Hubungi** (semua role): WA Center, majelis kelompok (otomatis dari kelompok; hanya bila penatua mencentang "boleh ditampilkan ke jemaat" di tab Kontak warga),
  Kepala Kantor, Pendeta; respons hanya memuat nama + tautan, bukan nomor mentah
- **Form Warga**: centang "boleh ditampilkan ke jemaat"; round-trip + paritas skema diperluas, **mutation check** (hapus pemetaan field → 2 tes gagal)
- Tes: API 192 → 232 (+40), web 106 → 110 (+4); `type-check` dan `build` bersih. `PORTAL_URL` (env, default `https://jemaat.gkjjakarta.org`) menentukan `{{url_portal}}`

### ⚠️ Blockers Ditemukan Saat Sprint
- UI (modal Info Akun, tab Pengaturan, halaman Hubungi) **belum divalidasi visual di browser** — hanya tes komponen + type-check + build
- Tes komponen `InfoAkunModal` untuk jalur galat gagal aneh bila dijalankan lewat mock `api` (galat tampil sebagai kegagalan tes walau UI benar; hook yang sama
  lulus di tes terisolasi). Dipindah ke tes dengan hook di-mock; penyebab pastinya belum ditemukan (LOW)
- Migrasi baru **belum dijalankan di produksi**; deploy memerlukan `prisma migrate deploy` (konfirmasi Daru)
- Belum ada commit; pekerjaan masih di working tree

### 🏃 Next Sprint
Sprint 11: Role Jemaat (lihat & ubah data pribadi, alamat KK hanya kepala keluarga, antrean verifikasi, catatan jemaat)

---

## [2026-10-05 23:45 WIB] — Sprint 9/9 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Senin, 5 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 9 Selesai: Penomoran KK Aman, Form Keluarga Satu Jalur, Tes Stabil
- `createKeluarga`: nomor KK = `KLG` + ID baris dalam transaksi (sebelumnya `KLG` + `count()+1` → duplikat/500 setelah ada KK terhapus
  atau dua permintaan bersamaan; kolom `nomor_keluarga` `@unique`). Konsisten dengan `warga.service` dan `import.ts`; nomor lama tidak bentrok
  (nomor lama ≤ ID barisnya < ID baru). 5 tes baru; **mutation check** (kembali ke `count()`) membuat 5 tes gagal
- Form Keluarga satu jalur: `keluargaToFormDefaults`/`buildKeluargaPayload` (`apps/web/src/lib/keluargaPayload.ts`) dipakai `keluarga/page.tsx`
  dan `keluarga/[id]/page.tsx`; string kosong sekarang tersimpan `NULL` (sebelumnya `''`); tes round-trip + paritas skema ↔ nilai awal
  (mutation check: hapus satu field → 3 tes gagal)
- Tes API stabil: `retry: 2` di `apps/api/vitest.config.ts`. **Akar flake**: supertest membuka server sementara per permintaan →
  `socket hang up` saat mesin sibuk (direproduksi 1 dari 4 run paralel; setelah retry 10 dari 10 run paralel lulus). Bukan bug aplikasi.
  Kegagalan deterministik tetap gagal 3x
- `.gitignore`: `docs/final-import-*.xlsx` (file lokal berisi data pengguna); file asli tidak diubah
- Total tes: API 187 → 192, web 101 → 106; `type-check` dan `build` bersih di kedua workspace
- Commit: lihat riwayat git (sprint 9)

### ⚠️ Blockers Ditemukan Saat Sprint
- Tidak ada blocker baru. Catatan: KK yang sudah ada dengan `kelompokId` kosong lolos validasi API (`kelompokId` opsional) walau form mewajibkan pilih kelompok —
  tidak diubah di sprint ini (LOW)
- Tampilan di perangkat nyata (bar pembaruan, form Keluarga) masih hanya terverifikasi lewat tes & build

---

## [2026-10-05 22:30 WIB] — Sprint 8/8 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Senin, 5 Oktober 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 8 Selesai: Konsistensi Data & Scoping — Tes Round-Trip, Penatua Fail-Closed, Peta per Peran
- Scoping baca Penatua **fail-closed** (`listWarga`/`listKeluarga`/`getWargaById`/`getKeluargaById`) memakai helper bersama `dashboardScope.ts`; penatua tanpa kelompok tidak lagi melihat semua data
- **Batas tulis penatua** di backend: `createWarga`, `updateWarga` (pindah KK), `createKeluarga`, `updateKeluarga` — KK/kelompok di luar miliknya → 403 (celah ditemukan retro: sebelumnya hanya UI `/m` yang mengunci kelompok)
- `GET /dashboard/map`: VIEWER mendapat `[]`; kartu peta disembunyikan untuk VIEWER
- Tes round-trip API per peran (`warga.roundtrip.test.ts`, 22 tes, store in-memory) dan tes round-trip form (`wargaPayload.roundtrip.test.tsx`, 5 tes, termasuk penjaga paritas skema ↔ `wargaToFormDefaults`); **mutasi uji** (proteksi tulis / satu field dimatikan) terbukti membuat tes gagal
- Tes baru: `keluarga.service.test.ts`, `dashboard.route.test.ts`, tambahan di `warga.service.test.ts`
- Total tes: API 126 → 178, web 69 → 74; `type-check` dan `build` bersih di kedua workspace
- Commit: lihat riwayat git (sprint 8)

### ⚠️ Blockers Ditemukan Saat Sprint
- Penomoran KK `nomorKeluarga = KLG + (count()+1)` di `createKeluarga` rawan duplikat/bentrok setelah ada data terhapus atau pembuatan bersamaan (path warga memakai ID, path ini tidak). MED — belum dikerjakan
- Uji tampilan di perangkat nyata (iPhone, peta VIEWER) belum dilakukan; hanya verifikasi kode & tes

---

## [2026-07-09 08:05 WIB] — Sprint 7/7 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Kamis, 9 Juli 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 7 Selesai: Perpindahan Jemaat — Frontend (List, Form, Cetak PDF, Email, WhatsApp)
- `hooks/usePerpindahan.ts`: list + mutations (create/update/approve/validate/remove/kirimEmail)
- `lib/perpindahanWhatsapp.ts`: build pesan & kirim WhatsApp ringkasan surat
- Halaman `/perpindahan`: filter jenis+search, badge status 3 kondisi (Menunggu
  Approval/Disetujui/Divalidasi) dengan info nama & tanggal approver/validator, aksi
  role-gated (Approve/Validate/Cetak PDF/Kirim Email/Kirim WhatsApp/Hapus)
- `PerpindahanForm.tsx`: search-select warga, validasi wargaId & jenis wajib
- Test baru: `PerpindahanForm.test.tsx` (3 test) + `perpindahanWhatsapp.test.ts` (4 test) —
  total test suite `apps/web` 22/22 pass, `type-check` & `build` bersih
- Verifikasi end-to-end manual via API (server dev sementara, port terpisah dari dev
  server user yang stale): catat → approve (status warga belum berubah) → validate
  (status → PINDAH_KELUAR) → cetak PDF (valid, 1995 bytes) → kirim email (dev log
  terkonfirmasi) — semua sesuai DoD
- Commit: `5bfa313`

### ⚠️ Blockers Ditemukan Saat Sprint
- Dev server API milik user di port 4000 ternyata proses lama (sejak 5 Juli, sebelum
  Sprint 5-7 ada) tanpa hot-reload aktif — tidak dikenali route Perpindahan/Import
  terbaru. Tidak disentuh (bukan proses yang dimulai sesi ini); verifikasi manual
  dilakukan lewat instance sementara di port lain. User disarankan restart dev server
  API-nya sendiri kalau ingin mencoba fitur ini secara interaktif.

### 🏃 Next Sprint
Belum ada sprint terjadwal berikutnya (Sprint 1-7 semua selesai). Rekomendasi retro
2026-07-08 masih berlaku untuk siklus berikutnya — lihat `RETRO.md`.

---

## [2026-07-08 20:55 WIB] — Sprint 6/7 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Rabu, 8 Juli 2026
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 6 Selesai: Test Coverage — Bulk Import & Validasi Warga (Backend)
- Sprint disisipkan sebelum Sprint 7 (Perpindahan Jemaat: Frontend, semula bernomor Sprint 6) —
  dipicu gate baru di `sprint.md` yang membaca `RETRO.md` sebelum mulai: blocker test coverage
  `import.ts`/`warga.service.ts` sudah HIGH & muncul 5x retro berturut-turut tanpa pernah jadi
  sprint eksplisit
- `apps/api/tests/routes/import.route.test.ts` (18 test): `POST /api/import/warga` &
  `/api/import/pengguna` — validasi baris, duplikat NIK/nomorInduk/username/email, resolve
  kelompok & buat KK baru, generate nomorAnggota, batas 200 rows, password ter-hash bukan plaintext
- `apps/api/tests/services/warga.service.test.ts` (26 test): `listWarga` (scoping
  `PENATUA_KELOMPOK`, search NIK terenkripsi, redaksi field per role UU PDP Pasal 16),
  `getWargaById`, `createWarga`/`updateWarga` (enkripsi NIK, transisi konsen PDP,
  buat KK baru), `deleteWarga`, `bulkValidasiWarga`
- Coverage naik dari 0%: `import.ts` 5.21% → 91.3%, `warga.service.ts` 3.61% → 97.59%
- Total test suite: 107/107 pass, `type-check` bersih di `apps/api`
- Tidak ada perubahan logic di `import.ts`/`warga.service.ts` — murni penambahan test
- Commit: `54c3e39`

### ⚠️ Blockers Ditemukan Saat Sprint
Tidak ada blocker ✅

### 🏃 Next Sprint
Sprint 7 — Perpindahan Jemaat: Frontend (List, Form, Cetak PDF, Email, WhatsApp)

---

## [2026-07-08 19:42 WIB] — Sprint 5/6 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Rabu, 8 Juli 2026 pukul 19:42 WIB
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 5 Selesai: Perpindahan Jemaat — Backend (CRUD, Approval, Surat PDF, Email)
- Migration `perpindahan_approver_ke_user`: `Perpindahan.approvedBy`/`validatedBy` dipindah dari `Warga` ke `User` (staf yang login selalu punya identitas via JWT, tidak semua staf punya baris `Warga`), tambah field `approvedAt`/`validatedAt`
- `perpindahan.service.ts`: list/get/create/update/approve/validate/delete, 2 tahap sign-off (approve → validate)
- Sinkronisasi otomatis `warga.statusKeanggotaan` saat **validate** (bukan approve): MASUK→AKTIF, KELUAR→PINDAH_KELUAR, MENINGGAL→MENINGGAL, dalam satu transaksi
- `surat.service.ts`: generate PDF "Surat Keterangan Pindah/Meninggal Jemaat" via `pdfkit`, dengan 2 baris tanda tangan (nama + jabatan + tanggal) untuk approver dan validator
- `email.service.ts` di-extend dengan `sendSuratPerpindahanEmail` (lampiran PDF, reuse transporter yang ada)
- Route `perpindahan.ts`: endpoint CRUD + `approve`/`validate` (role-gated berbeda tingkat) + `surat.pdf` (preview kapan saja) + `kirim-email` (hanya setelah validated)
- Test baru: `perpindahan.service.test.ts` (11 test) + `perpindahan.route.test.ts` (7 test) — total 63/63 test pass, `type-check` & `build` bersih di `apps/api`
- Commit: `514cc4b`

### ⚠️ Blockers Ditemukan Saat Sprint
- npm cache global (`~/.npm`) berisi file root-owned dari bug npm versi lama, menyebabkan `EACCES` saat install `pdfkit`/`date-fns` — di-resolve dengan cache folder sementara tanpa perlu `sudo chown` di mesin user

### 🏃 Next Sprint
Sprint 6 — Perpindahan Jemaat: Frontend (List, Form, Cetak PDF, Email, WhatsApp)

---

## [2026-07-08 18:57 WIB] — Sprint 4/7 | ✅ DONE (backfill retroaktif)

**Project**: Database Warga GKJJ
**Reviewed**: Rabu, 8 Juli 2026
**Reviewed by**: Claude Code Sprint Agent

> **Catatan**: entry ini ditulis retroaktif pada 2026-07-09 (saat eksekusi Sprint 7), dipicu gate
> "cek commit yatim" baru di `sprint.md`. Sprint 4 dikerjakan 2026-07-08 di luar alur `/sprint`
> normal (permintaan langsung user di tengah sesi lain, commit `1f2d520` tanpa label sprint), lalu
> didokumentasikan retroaktif di `sprints/sprint_04.md` — tapi laporan PM/CHANGELOG-nya baru
> menyusul sekarang. Lihat `RETRO.md` entry 2026-07-08 (section "Gap Skill Coverage") untuk detail
> gap ini.

### ✅ Sprint 4 Selesai: Kepatuhan PDP — Cookie Consent, Kebijakan Privasi, Konsen per-Warga
- Halaman `/kebijakan-cookie` dan `/kebijakan-privasi` (UU PDP No. 27/2022), bisa diakses tanpa login
- Cookie consent banner site-wide (pilihan "Hanya Esensial"/"Terima Semua" di `localStorage`), link kebijakan di footer login desktop & mobile
- Field `konsenPDP`/`tanggalKonsen` per-warga disambungkan penuh: `tanggalKonsen` ditentukan server (bukan client), hanya diisi ulang saat transisi belum-setuju → setuju, dikosongkan saat consent ditarik
- Checkbox konsen PDP di form warga (desktop) + tampilan status di halaman detail warga
- Skill baru `/eval` untuk evaluasi usulan fitur sebelum sprint planning, langsung diuji dengan audit kepatuhan PDP (`evals/EVAL_pdp-data-warga-jemaat_2026-07-08.md`) — menemukan 2 gap belum dikerjakan (lihat Rekomendasi)
- Verifikasi manual end-to-end via curl: create/tarik/re-consent PDP semua sesuai ekspektasi; type-check & build bersih di `apps/api`/`apps/web`
- Commit: `1f2d520`

### ⚠️ Blockers Ditemukan Saat Sprint
Tidak ada blocker ✅

### 💡 Rekomendasi PM
1. Gap dari audit `/eval`: visibilitas status konsen (badge/filter) di list `/warga` belum ada (effort kecil)
2. Kebijakan retensi (`retensiHingga`) butuh keputusan pengurus gereja dulu sebelum bisa dirancang teknis — **NEEDS MORE INFO**, bukan keputusan sepihak engineering
3. (Sudah ditindaklanjuti di Sprint 6) Test coverage `warga.service.ts`/`import.ts` — resolved 2026-07-08/09, lihat entry Sprint 6/7 di atas

### 🏃 Next Sprint
Sprint 5 — Perpindahan Jemaat: Backend (CRUD, Approval, Surat PDF, Email)

---

## [2026-07-05 15:32 WIB] — Sprint 3/3 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Minggu, 5 Juli 2026 pukul 15:32 WIB
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 3 Selesai: Reset Password Mandiri — Frontend (Desktop & Mobile)
- `forgotPasswordRequest` & `resetPasswordRequest` ditambahkan di `lib/auth.ts`
- Link "Lupa password?" ditambahkan di halaman login desktop & mobile
- Halaman `/forgot-password` & `/reset-password` (desktop) — `useSearchParams` dibungkus `<Suspense>`
- Halaman `/m/forgot-password` & `/m/reset-password` (mobile), styling konsisten dengan `/m/login`
- Pesan sukses forgot-password tampil persis dari response API (anti user-enumeration, tidak dibuat pesan sendiri)
- Validasi zod: password baru minimal 8 karakter, konfirmasi password harus cocok
- Test baru `ResetPasswordForm.test.tsx`, total 15/15 test pass, `type-check` & `build` bersih
- **Alur end-to-end diverifikasi manual** via `npm run dev`: forgot-password → link muncul di dev email log → reset-password → login dengan password baru berhasil → token yang sama ditolak saat dipakai ulang
- Commit: `cf84b0a`

### ⚠️ Blockers Ditemukan Saat Sprint
Tidak ada blocker saat ini ✅ (sprint ini murni frontend, tidak menyentuh Prisma/Docker)

### 🏃 Next Sprint
Tidak ada sprint berikutnya terdaftar di `sprints/` — Sprint 1–3 (reset password mandiri, end-to-end) sudah selesai semua. Lihat `RETRO.md` untuk rekomendasi siklus berikutnya (test coverage `import.ts`/`warga.service.ts` sudah dieskalasi ke HIGH).

---

## [2026-07-05 15:20 WIB] — Sprint 2/3 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Minggu, 5 Juli 2026 pukul 15:20 WIB
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 2 Selesai: Reset Password Mandiri — Backend (Migration, Email Service, Endpoint)
- Kolom `resetTokenHash` & `resetTokenExpiry` ditambahkan ke model `User` + migration `add_password_reset_token`
- Migration terpisah `sync_schema_with_existing_features` untuk catch-up schema drift dev DB lokal yang belum pernah tercatat (activity_log, master_kelurahan, komisi_config, kepala_keluarga_id, dsb — fitur sprint-sprint sebelumnya)
- `email.service.ts` dibuat dengan fallback `jsonTransport` (tidak butuh SMTP asli untuk dev)
- `requestPasswordReset` & `resetPassword` ditambahkan di `auth.service.ts`, anti user-enumeration (pesan response identik)
- Endpoint `POST /api/auth/forgot-password` (rate limited 5/15menit) & `POST /api/auth/reset-password` ditambahkan, tanpa auth middleware
- Env vars SMTP & `APP_URL` ditambahkan ke `.env.example`
- Test baru: `auth.service.reset.test.ts` & `auth.reset.route.test.ts` — total 46/46 test pass, `type-check` bersih (api & web)
- Commit: `0e1f457`

### ⚠️ Blockers Ditemukan Saat Sprint
- Port Postgres dev (5433) bentrok dengan container project lain (`fw_odoo_db`) — di-resolve dengan pindah ke port 5435 (docker-compose.yml, README.md, .env.example diupdate), dikonfirmasi ke user sebelum diubah
- DB dev lokal drift dari `schema.prisma` (migration history tidak lengkap untuk beberapa fitur lama) — di-resolve dengan `prisma migrate reset` (dikonfirmasi eksplisit ke user karena Prisma AI-safety-gate) lalu reseed data master

### 🏃 Next Sprint
Sprint 3 — Reset Password Mandiri: Frontend (Desktop & Mobile)

---

## [2026-07-05 10:47 WIB] — Sprint 2/3 | ⚠️ AT RISK

**Project**: Database Warga GKJJ
**Reviewed**: Minggu, 5 Juli 2026 pukul 10:47 WIB
**Reviewed by**: Claude Code PM Agent

### 📊 Sprint Status
- **Current**: Sprint 2 — Reset Password Mandiri: Backend (Migration, Email Service, Endpoint)
- **Progress**: 0/8 Definition of Done items selesai (0%)
- **Timeline**: ⚠️ AT RISK — sprint baru saja pindah ke Sprint 2 (belum ada commit kode untuk sprint ini), dan prasyarat teknis (Postgres dev) belum jalan sehingga langkah pertama sprint (migration Prisma) belum bisa dieksekusi

### ✅ Done Since Last Review
- feat(sprint-1): tombol kirim WhatsApp template di kartu anggota mobile (`d63f5a2`) — Sprint 1 selesai & diverifikasi (type-check, build, test 11/11 pass)
- docs: update CHANGELOG PM log & tracker untuk penyelesaian Sprint 1 (`83c8e49`)
- improve(skills): kunci qa/devops/sprint/pm ke stack Express+TS+Prisma & Next.js (`2a19771`)
- `sprints/.current_sprint` sudah maju ke `2`, tapi belum ada kode Sprint 2 (`nodemailer`, `email.service.ts`, `resetTokenHash`, endpoint `forgot-password`) yang dibuat

### ⚠️ Blockers & Risks
| Severity | Item | Sprint Terdampak |
|----------|------|-----------------|
| HIGH | Container Postgres/Redis dev (`docker compose`) belum running — `docker compose ps` kosong meski daemon Docker aktif. Sprint 2 butuh `prisma migrate dev` yang perlu Postgres lokal jalan | Sprint 2 (blocking, task #2) |
| MED | `import.ts` (bulk-import Excel) & `warga.service.ts` (bulk-validate) masih 0% test coverage — carry-over dari 2 review PM sebelumnya, belum ada file test baru untuk keduanya meski Vitest sudah di-setup | Berjalan di produksi tanpa test — risiko terhadap ~2000 data warga |
| LOW | Sprint 3 (frontend reset password) explicit menyatakan "jangan jalankan kalau Sprint 2 belum selesai" — pastikan urutan eksekusi dijaga | Sprint 3 |

### 💡 Rekomendasi PM
1. Jalankan `docker compose up -d` untuk start Postgres & Redis dev sebelum mulai eksekusi Sprint 2 — ini blocker langsung untuk task migration di awal sprint.
2. Tambah test coverage untuk `import.ts` & `warga.service.ts` (bulk-validate) — sudah tiga kali review berturut-turut tanpa tindak lanjut, dan fitur ini menyentuh data produksi ~2000 warga secara langsung.
3. Eksekusi Sprint 2 penuh sesuai desain `jsonTransport` fallback (tidak perlu kredensial SMTP asli malam ini) sebelum lanjut ke Sprint 3 — jangan skip verifikasi `type-check` & `test` di akhir sprint.

### 🏃 Next Sprint
Sprint 3 — Reset Password Mandiri: Frontend (Desktop & Mobile)

---

## [2026-07-05 10:11 WIB] — Sprint 1/3 | ✅ DONE

**Project**: Database Warga GKJJ
**Reviewed**: Minggu, 5 Juli 2026 pukul 10:11 WIB
**Reviewed by**: Claude Code Sprint Agent

### ✅ Sprint 1 Selesai: Tombol Kirim WhatsApp Template di Kartu Anggota Mobile
- Ekstrak logika kirim WA ke helper bersama `apps/web/src/lib/kartuWhatsapp.ts`
- Halaman desktop `kartu/page.tsx` diupdate memakai helper bersama (tanpa duplikasi kode)
- Tombol kirim WA ditambahkan di hasil pencarian mobile `/m/kartu`, dengan `stopPropagation` agar tidak memicu navigasi
- Tombol "Kirim Kartu via WhatsApp" ditambahkan di halaman detail warga mobile (task opsional #4, ikut dikerjakan)
- Verifikasi: `type-check` ✅, `build` ✅, `test` (11/11) ✅
- Commit: `d63f5a2`

### ⚠️ Blockers Ditemukan Saat Sprint
Tidak ada blocker saat ini ✅ (catatan: `next lint` di-skip karena project belum ada konfigurasi ESLint — di luar scope verifikasi sprint ini)

### 🏃 Next Sprint
Sprint 2 — Reset Password Mandiri: Backend (Migration, Email Service, Endpoint)

---

## [2026-07-05 10:01 WIB] — Sprint 1/3 | ✅ ON TRACK

**Project**: Database Warga GKJJ
**Reviewed**: Minggu, 5 Juli 2026 pukul 10:01 WIB
**Reviewed by**: Claude Code PM Agent

### 📊 Sprint Status
- **Current**: Sprint 1 — Tombol Kirim WhatsApp Template di Kartu Anggota Mobile
- **Progress**: 0/6 Definition of Done items selesai (0%)
- **Timeline**: ✅ ON TRACK — sprint plan baru dibuat kemarin (2026-07-04), scope kecil & murni frontend (tanpa perubahan backend), belum ada indikasi keterlambatan

### ✅ Done Since Last Review
- docs: README.md diperbarui ke v1.2 (fitur yang belum tercatat didokumentasikan)
- docs: panduan penatua kelompok + sprint plan untuk 3 sprint ke depan (WA mobile, reset password backend, reset password frontend)
- fix: samakan port `DATABASE_URL` di README & `.env.example` dengan `docker-compose.yml`
- Belum ada commit kode untuk Sprint 1 itu sendiri — `apps/web/src/lib/kartuWhatsapp.ts` (task #1 sprint) belum dibuat

### ⚠️ Blockers & Risks
| Severity | Item | Sprint Terdampak |
|----------|------|-----------------|
| MED | `import.ts` (bulk-import Excel) & `warga.service.ts` (bulk-validate) masih 0% test coverage — menyentuh ~2000 data warga produksi langsung | Carry-over dari review sebelumnya, belum ditindaklanjuti |
| LOW | `docs/final-import-pengguna.xlsx` untracked di working tree — perlu dipastikan bukan file berisi data warga asli sebelum ter-commit tidak sengaja | N/A |
| LOW | Docker daemon tidak berjalan — status healthy Postgres/Redis dev (`docker-compose.yml`) tidak bisa diverifikasi otomatis | Sprint 2 (butuh migration DB) |

### 💡 Rekomendasi PM
1. Mulai eksekusi Sprint 1 — scope kecil (4 task, murni frontend, tanpa backend), cocok diselesaikan cepat sebelum lanjut ke Sprint 2 yang lebih besar (migration + email service).
2. Tambah test coverage untuk `import.ts` & `warga.service.ts` (bulk-validate) sebelum operasi bulk berikutnya menyentuh data produksi — sudah dua kali review berturut-turut tanpa tindak lanjut.
3. Periksa `docs/final-import-pengguna.xlsx` (untracked) — pastikan tidak berisi data warga asli sebelum di-commit atau hapus jika hanya file sisa proses import.

### 🏃 Next Sprint
Sprint 2 — Reset Password Mandiri: Backend (Migration, Email Service, Endpoint)

---

## [2026-07-04 18:50 WIB] — Continuous Delivery | ⚠️ AT RISK

**Project**: Database Warga GKJJ
**Reviewed**: Sabtu, 4 Juli 2026 pukul 18:50 WIB
**Reviewed by**: Claude Code PM Agent

### 📊 Status
- **Model kerja**: Belum sprint-aware (tidak ada folder `sprints/`) — analisis berbasis git log & kondisi repo.
- **Total commit**: 25 (sepanjang riwayat repo)
- **Commit 7 hari terakhir**: 1 — `9d54a08 feat: tambah fitur bulk-import pengguna via Excel + migration & seed penatua kelompok` (2026-07-03)
- **Commit hari ini**: 0
- **Area paling aktif minggu ini**: fitur import pengguna (`apps/web/.../pengguna/page.tsx`, `ImportPenggunaModal.tsx`, `apps/api/src/routes/users.ts`, `import.ts`, migration `add_warga_validated_by`, `seed.ts`)

### ✅ Done Since Last Review
- Fitur bulk-import pengguna via Excel (username/penatua kelompok) + migration & seed pendukung
- Fix: trust proxy untuk express-rate-limit di belakang Nginx
- Fix: deploy script PM2 selalu jalan dari root user
- Fitur Validasi Data warga (bulk validate/revert + stamp)
- Setup infrastruktur testing (Vitest) di `apps/api` dan `apps/web` — 35 test backend (auth, error handler, enkripsi field) + 11 test frontend (Badge, Pagination), semua passing
- Perbaikan konfigurasi email PM Agent: `scripts/pm_email.applescript` dikunci ke `daru@sunartha.co.id`, CC list tim `@sunartha.co.id` (tidak relevan untuk project pribadi ini) dihapus

### ⚠️ Blockers & Risks
| Severity | Item | Dampak |
|----------|------|--------|
| MED | Fitur bulk-import (Excel) & bulk-validate warga — dua area paling berisiko karena langsung menyentuh ~2000 data warga produksi — masih 0% test coverage (`import.ts` 313 baris, `warga.service.ts` 349 baris) | Risiko silent bug di operasi bulk produksi |
| LOW | Working tree berisi banyak perubahan belum di-commit (setup testing, `CLAUDE.md`, `.claude/commands/`, `scripts/`) sejak sesi ini | Kalau belum di-commit, hilang kalau ada reset/checkout tidak sengaja |
| LOW | Docker daemon tidak berjalan di mesin ini — `docker-compose.yml` (postgres + redis dev) tidak bisa diverifikasi status healthy-nya | Development lokal yang bergantung container ini perlu Docker Desktop dinyalakan dulu |

### 💡 Rekomendasi PM
1. Prioritaskan `/qa write` untuk `import.ts` (bulk import Excel) dan `warga.service.ts` (bulk validate/revert) — area produksi paling berisiko dan saat ini paling tidak teruji.
2. Commit perubahan yang masih ada di working tree (setup Vitest + 46 test yang sudah lulus, fix email PM Agent) supaya jadi baseline yang aman, bukan cuma tersimpan lokal.
3. Nyalakan Docker Desktop kalau development lokal butuh Postgres/Redis dari `docker-compose.yml`.

### 🏃 Next
Belum ada sprint terjadwal — lanjutkan model continuous delivery, dengan fokus jangka pendek pada penambahan test coverage di area bulk-operasi sebelum menambah fitur baru.

---
