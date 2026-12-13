# Analisa: Agenda / Landing Kegiatan Jemaat

*Diskusi 10 Nov 2026. Status: **analisa disimpan, belum dikerjakan**. Keputusan Daru: ini menjadi bagian dari `my.gkjjakarta.org` (portal jemaat); urutan menu yang didahulukan akan dibahas kemudian.*

## Kebutuhan
Landing publik berisi informasi kegiatan mendatang: jadwal ibadah, kegiatan gereja, UPK, dan kegiatan lain yang melibatkan warga. Login tetap diarahkan ke halaman login. Harus mudah dipakai di layar HP.

## Temuan dari kode (10 Nov)
- `kegiatan.gkjjakarta.org` saat ini adalah aplikasi RKA internal (`/` hanya mengarahkan ke `/login` atau `/program`).
- Belum ada data agenda. `KegiatanJadwal` hanya jadwal dalam usulan program: tanggal saja, tanpa jam, tanpa kategori ibadah, tanpa pengulangan. Program 2027 juga belum disetujui muker. Agenda butuh model baru.
- `docs/PLATFORM.md` sudah menetapkan `my.gkjjakarta.org` sebagai portal jemaat (info ibadah, kegiatan, renungan, layanan), belum dibangun (`apps/portal`, :3100, SSR, membaca `api`). Agenda menjadi salah satu menunya.

## Feedback
- Visibilitas per agenda: Publik / Login / Internal (rapat majelis dan pengurus tidak boleh publik).
- Pengisi: pengurus UPK mengusulkan, sekretariat menerbitkan (satu langkah persetujuan).
- Ibadah berulang: pola mingguan + pengecualian (hari raya, perubahan jam), bukan input manual tiap minggu.
- Jangan mengganggu RKA (pengajuan ditutup 10 Nov, pra-muker 15 Nov, muker 22 Nov): modul terpisah, tidak menyentuh tabel RKA.

## Desain mobile (usulan)
Tampilan utama: **daftar agenda per hari**; kalender bulan sebagai pelengkap; grid per jam hanya untuk admin desktop (cek bentrok ruang).

```
┌─────────────────────────┐
│ [logo] GKJ Jakarta      │
│ Agenda Jemaat  [Masuk]  │
├─────────────────────────┤
│ ┏━ Ibadah berikutnya ━┓ │
│ ┃ Minggu, 16 Nov      ┃ │
│ ┃ 07.00 · 09.30 · 17.00┃ │
│ ┃ [Lokasi] [Streaming]┃ │
│ ┗━━━━━━━━━━━━━━━━━━━━━┛ │
├─────────────────────────┤
│ Sen Sel Rab Kam Jum Sab Min │  strip 14 hari, geser,
│ 10  11  12  13  14 [15] 16 │  titik = ada agenda
├─────────────────────────┤
│ [Semua][Ibadah][UPK][Gereja]│  chip filter
│ [Cari kegiatan…]            │
├─────────────────────────┤
│ SABTU, 15 NOV · Hari ini│
│ ┌─────────────────────┐ │
│ │ 09.00  Pra-Muker    │ │
│ │ ▪ Kemajelisan       │ │
│ │ 📍 Aula GKJ Jakarta │ │
│ └─────────────────────┘ │
│ MINGGU, 16 NOV  …       │
├─────────────────────────┤
│ [Daftar] [Bulan]  [🔔 Langganan]│
└─────────────────────────┘
```

- Detail kegiatan = bottom sheet: tanggal/jam, penyelenggara, lokasi + tombol Maps, deskripsi, PIC, **Bagikan ke WhatsApp**, **Tambah ke kalender**.
- Hari kosong tidak ditampilkan; scroll tak terbatas ke depan.
- Fitur bernilai tinggi: **feed ICS** (langganan Google/iPhone Calendar), **pratinjau WhatsApp** (`/agenda/{id}` dengan OG tag), SSR untuk sinyal lemah dan SEO, status **Dibatalkan/Diubah** tampil (tidak dihapus diam-diam), tombol **Masuk** ke `/login` (jika sudah login: "Ke Aplikasi").

## Model data (usulan)
Tabel `Agenda`: `judul`, `kategori` (Ibadah / UPK / Kegiatan Gereja / Pelayanan / Lainnya), `unitId?`, `mulai`, `selesai`, `seharianPenuh`, `lokasi`, `tautanMaps?`, `tautanDaring?`, `deskripsi`, `visibilitas`, `status` (Draft / Menunggu / Terbit / Dibatalkan), `aturanUlang?` + tabel `pengecualian`. API mengembangkan pola berulang untuk rentang tanggal. Endpoint publik `GET /api/publik/agenda?dari=&sampai=` dengan cache singkat dan pembatas laju; hanya agenda Publik, tanpa data pribadi.

Kemudian: kegiatan dari program yang sudah disetujui dapat dipromosikan menjadi agenda.

## Fase (usulan)
| Fase | Isi |
|---|---|
| 1 | Model + API publik, tampilan mobile (strip hari, daftar, filter, detail), form admin/sekretariat, ibadah berulang, tautan `/login` |
| 2 | Feed ICS, pratinjau WhatsApp, tampilan bulan, UPK mengusulkan lalu sekretariat menerbitkan |
| 3 | Kegiatan dari program disetujui, notifikasi, absensi QR per kegiatan (Sprint 13B) |

## Pertanyaan terbuka
1. Siapa pengisi utama agenda; sekretariat saja di awal atau UPK langsung mengusulkan?
2. Agenda Internal (rapat majelis/pengurus) ikut dikelola di sini atau hanya untuk warga?
3. Jadwal ibadah: jumlah ibadah per Minggu, lokasi/bahasa, tautan streaming.
4. Waktu: sesudah muker 22 Nov atau paralel? (Saran: sesudah pra-muker.)
5. ~~Nama/tempat: root `kegiatan.*`~~ **Diganti keputusan:** agenda hidup di `my.gkjjakarta.org`; `kegiatan.*` tetap aplikasi RKA internal dan tidak diubah.
6. **Baru:** menu mana di portal `my` yang didahulukan (agenda ibadah/kegiatan, renungan, layanan, area "Saya"). Rujukan: `RENCANA_PORTAL_JEMAAT.md`, `desain-portal/`, `PLATFORM.md`.
