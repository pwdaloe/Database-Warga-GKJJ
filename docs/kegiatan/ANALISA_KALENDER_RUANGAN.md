# Analisa: Kalender Kegiatan, Master Ruangan, dan Pemetaan ke Tanggal

*Diskusi 2 Des 2026, diperbarui 4 Des. Status: **analisa; master ruangan sudah dibuat (v0.9.0), kalender belum dikerjakan**. Memperluas dan, di bagian penempatan, memperbarui `../ANALISA_AGENDA_JEMAAT.md` (10 Nov). **Bagian "Pembaruan 4 Des" di bawah menggantikan model data dan alur impor di atasnya bila bertentangan.***

## Kebutuhan
Kalender kegiatan gerejawi yang tersinkron dengan kegiatan yang sudah diisi di aplikasi Kegiatan (RKA), lengkap dengan tempat pelaksanaan: ruangan di dalam gereja (master data) atau di luar gereja. Tujuan akhir: seluruh kegiatan terpetakan ke tanggal-tanggal yang tersedia pada tahun berjalan.

## Kondisi sekarang (dari kode, 2 Des)
- `KegiatanJadwal` hanya berisi tanggal (tanpa jam), `kategoriWaktu` (`SEKALI / PERIODE / RENTANG / TAHUN`), dan `lokasi` teks bebas 150 karakter. Banyak aktivitas belum bertanggal karena masih rencana.
- `../ANALISA_AGENDA_JEMAAT.md` sudah membahas tabel `Agenda`, visibilitas, pola berulang, feed ICS, dan portal `my`. Belum ada master ruangan, kalender liturgi, maupun hubungan ke program RKA.
- Muker 30 Nov sudah lewat, jadi versi `DISETUJUI` mulai tersedia sebagai bahan kalender 2027.

## Arsitektur: tiga lapisan

```
RKA (ada)              Penjadwalan (baru)               Tampilan
KegiatanJadwal   ───►  Pelaksanaan (occurrence)  ───►   Kalender internal (admin, grid ruang)
 "apa & kapan kira2"    tanggal+jam, lokasi, status      Agenda publik/login (portal my, ICS)
                        ▲
Kalender dasar ─────────┘  hari raya, ibadah rutin, tanggal tertutup
Ruangan / Lokasi luar ──┘  master tempat
```

**Pemisahan inti:** `KegiatanJadwal` tetap berarti rencana anggaran. Tanggal nyata, jam, dan tempat berada di entitas baru **Pelaksanaan**. Satu aktivitas dapat memiliki banyak pelaksanaan (mis. Katekisasi 8 pertemuan). Satu pelaksanaan dapat berdiri sendiri tanpa program (ibadah rutin, rapat majelis). Tanpa pemisahan ini, jadwal anggaran dan jadwal operasional saling merusak.

## Model data (usulan)

| Tabel | Isi utama |
|---|---|
| `Ruangan` | nama, kode, lantai/gedung, kapasitas, fasilitas, `aktif`, `perluPersetujuan` |
| `LokasiLuar` | nama, alamat, tautan Maps, kontak (dipakai ulang, tidak diketik bebas) |
| `Pelaksanaan` | `kegiatanJadwalId?`, `unitId?`, judul, `mulai`/`selesai` (timestamp), `seharianPenuh`, **`jenisTempat`** = `DALAM_GEREJA / LUAR_GEREJA / DARING / BELUM_DITENTUKAN`, `ruanganId?`, `lokasiLuarId?`, `tautanDaring?`, `visibilitas` (Publik / Login / Internal), `status` |
| `KalenderDasar` | hari raya/liturgi (Natal, Jumat Agung, Paskah, Pentakosta, Adven), hari libur, **tanggal tertutup** (mis. Minggu Sidang Jemaat) |
| `AturanUlang` + `Pengecualian` | ibadah mingguan dan pertemuan rutin |

**Status pelaksanaan:** `Direncanakan` → `Tentatif` → `Terkonfirmasi` → `Dibatalkan / Dipindah` (tidak dihapus diam-diam).

**Bentrok ruangan** dijaga di database: exclusion constraint Postgres (`tstzrange` + `btree_gist`), bukan hanya validasi aplikasi. Butuh SQL manual (pola `db push` yang menolak constraint di tabel berisi); ekstensi `btree_gist` mungkin memerlukan hak superuser di VPS, cek dulu.

## Pemetaan ke tanggal tahun berjalan

Ketersediaan **dihitung, bukan disimpan**:

```
Hari tersedia(ruang R) = semua hari
                       − KalenderDasar yang tertutup
                       − Pelaksanaan terkonfirmasi/tentatif di ruang R
                       − ibadah rutin (hasil ekspansi aturan ulang)
```

Alur untuk aktivitas dari RKA:
1. Aktivitas yang disetujui muker masuk **antrean "Belum dijadwalkan"**, dikelompokkan per unit dan bulan (dari `tanggalMulai` bila ada, atau `keteranganPeriode`).
2. Pengurus atau sekretariat memilih tanggal. Sistem menawarkan **slot kosong**, menandai bentrok, dan memperingatkan bila jatuh pada hari raya atau tanggal tertutup.
3. Aktivitas `PERIODE`, `RENTANG`, dan `TAHUN` diekspansi menjadi banyak pelaksanaan lewat aturan ulang.
4. **Dasbor cakupan:** berapa aktivitas sudah dijadwalkan, mana yang belum, mana yang tanggalnya lewat tanpa pelaksanaan (serupa kartu keselarasan v0.8.0).

**Tampilan:**
- Admin desktop: grid bulan/minggu, filter ruangan, bidang, unit.
- Heatmap kepadatan tahunan (pekan menumpuk atau kosong).
- Warga (HP): daftar per hari dan feed ICS, sesuai analisa agenda.

## Penempatan (memperbarui analisa 10 Nov)

Analisa 10 Nov: agenda hidup di `my.gkjjakarta.org`, terpisah dari RKA. Sinkronisasi dengan `KegiatanJadwal` membutuhkan basis `gkjj_kegiatan`. Usulan:

- **Modul penjadwalan dan master ruangan di `kegiatan-api`** (basis yang sama, relasi FK ke `KegiatanJadwal`). Tabel RKA yang ada **tidak diubah**, hanya ditambah tabel baru.
- **Portal `my` hanya membaca** lewat endpoint publik `GET /api/publik/agenda` (hanya visibilitas Publik, tanpa data pribadi, cache singkat, pembatas laju).

Tetap sejalan dengan keputusan sebelumnya (`my` sebagai wajah publik, RKA tidak terganggu), tetapi lokasi tulis data berpindah ke `kegiatan-api`.

## Fase (usulan)

| Fase | Isi |
|---|---|
| **A** | Master `Ruangan`, `LokasiLuar`, `KalenderDasar`; `Pelaksanaan` manual (tanggal, jam, tempat); deteksi bentrok; tampilan bulan dan minggu internal |
| **B** | Antrean "Belum dijadwalkan" dari program disetujui, saran slot kosong, dasbor cakupan, ibadah rutin (aturan ulang) |
| **C** | Endpoint publik, feed ICS, portal `my`, usulan dari UPK dan persetujuan sekretariat |
| **D** | Permintaan pinjam ruang oleh pihak luar/jemaat, perlengkapan (proyektor, konsumsi) per ruangan |

Fase A–B memenuhi tujuan "memetakan semua kegiatan ke tanggal tahun berjalan". Tiap fase = satu rilis MINOR (v0.9.0 dst.): tambah entri `apps/kegiatan-api/src/constants/rilis.ts` dan naikkan `version` di `package.json` kegiatan-api dan kegiatan-web.

## Pertanyaan terbuka
1. **Ruangan:** berapa ruangan di gereja; semua perlu persetujuan? Ada ruang yang dipakai bersamaan (mis. aula yang bisa disekat)?
2. **Pemegang kalender:** sekretariat saja yang mengonfirmasi, atau UPK boleh memesan ruang langsung?
3. **Rapat internal** (majelis, BPH, pengurus UPK): ikut dikelola di sini (visibilitas `Internal`)?
4. **Ibadah rutin:** masuk sejak Fase A? Tanpa ibadah Minggu, pemeriksaan bentrok ruang utama tidak akurat.
5. **Kalender dasar 2027:** ada dokumen kalender gerejawi/tata ibadah tahunan (hari raya, Minggu khusus, masa sidang) sebagai sumber, atau diketik manual?
6. **Tanggal aktivitas 2027:** sebagian besar yang disetujui muker sudah bertanggal, atau kebanyakan baru "bulan Maret" / "sepanjang tahun"? Menentukan seberapa penting saran slot.

Jawaban 1, 2, dan 4 paling mengubah skema.

## Langkah berikut
Setelah pertanyaan terjawab: perbarui `../ANALISA_AGENDA_JEMAAT.md` agar merujuk dokumen ini, lalu susun rencana sprint Fase A.

---

# Pembaruan 4 Des 2026: keputusan dan model revisi

Bahan: `kalender-kegiatan-gkj-jakarta-2027.md` (62 penanda bertanggal + 6 tema bulanan; datanya sudah divalidasi: hari cocok tanggal, ID unik, tanggal liturgi cocok dengan Paskah 28 Mar 2027) dan keterangan jadwal ibadah dari Daru.

## Keputusan
1. **Dua lapisan**: *Penanda kalender* (tanpa jam, tanpa ruang, tidak diperiksa bentrok) dan *Pelaksanaan* (berjam, memakai ruang, diperiksa bentrok). Pemeriksaan bentrok hanya untuk entri berjam.
2. **Ibadah rutin masuk Fase A** (bukan nanti), karena Ruang Ibadah baru terlihat terpakai bila ibadah Minggu ada.
3. **Penggabungan ibadah** pada bulan tertentu harus ada (mis. Pagi dan Siang digabung pukul 08.00).
4. **Catatan per kebaktian** (kehadiran, persembahan, Petugas Pembawa Firman, petugas pelayanan) **dicatat dulu sebagai rencana**, belum dibangun, tetapi model sekarang tidak boleh menutup jalan ke sana.

## Jadwal rutin yang dinyatakan
| Jenis | Kebaktian | Hari | Jam (WIB) | Ruang |
|---|---|---|---|---|
| Umum | Ibadah Pagi | Minggu | 06.30 | Ruang Ibadah |
| Umum | Ibadah Siang | Minggu | 09.00 | Ruang Ibadah |
| Umum | Ibadah Sore | Minggu | 17.00 | Ruang Ibadah |
| Kategorial | Kebaktian Anak | Minggu | 07.00 | Ruang Ibadah Anak |
| Kategorial | Kebaktian Pra Remaja | Minggu | 07.00 | Ruang Pra Remaja |
| Kategorial | Kebaktian Remaja | Minggu | 07.00 | Ruang Remaja |
| Kategorial | Kebaktian Pemuda | Minggu | 09.00 | Ruang Pra Remaja |

Konsekuensi: **master ruangan perlu dua ruangan tambahan** (Ruang Ibadah Anak, Ruang Remaja) selain tiga yang sudah ada. Ruang Pra Remaja dipakai dua kebaktian (07.00 dan 09.00), jadi **durasi** wajib diketahui agar tidak dianggap bentrok palsu atau bentrok yang terlewat.

## Model revisi

**Prinsip utama: kebaktian rutin di-*materialisasi* menjadi satu baris per tanggal**, bukan dihitung saat ditampilkan. Alasannya: kehadiran, persembahan, dan petugas (butir 4) melekat pada *satu kebaktian di satu tanggal*. Volume kecil: 7 jadwal x 52 Minggu = sekitar 364 baris per tahun.

```
JadwalRutin (templat)  ──generator──►  Pelaksanaan (satu baris per tanggal)  ◄── CatatanKebaktian (kelak)
PenyesuaianJadwal (gabung/ubah)  ────┘          ▲
PenandaKalender (liturgi, PGI, Sinode, tema bulan) ─ ditampilkan per tanggal, tidak ber-FK
```

| Tabel | Isi utama |
|---|---|
| `JadwalRutin` | nama, `jenis` (IBADAH_UMUM / IBADAH_KATEGORIAL / LAINNYA), `hari`, `jamMulai`, `durasiMenit`, `ruanganId`, `unitId?` (kategorial), `berlakuDari`, `berlakuSampai?`, `aktif` |
| `PenyesuaianJadwal` | `tipe` (GABUNG / GANTI_JAM / LIBUR), `tanggalMulai`, `tanggalSelesai`, `jadwalSumber[]`, `jamBaru?`, `durasiMenit?`, `ruanganId?`, `judulBaru?`, `alasan` |
| `Pelaksanaan` | `tanggalMulai`/`tanggalSelesai` (**date**), `jamMulai`/`jamSelesai` (opsional), `kode?` unik (kunci impor), `jadwalRutinId?`, `penyesuaianId?`, `kegiatanJadwalId?`, `unitId?`, `ruanganId?`, `jenisTempat`, `status`, `diubahManual`, `visibilitas`; unik (`jadwalRutinId`, `tanggalMulai`) |
| `PenandaKalender` | `kode` unik (mis. EVT-2027-001), tanggal mulai/selesai (**date**), `nama`, `kategoriId`, `subkategoriId`, `warnaId?`, `statusTanggal` (Terkonfirmasi/Tentatif), `sumber` |
| `TemaBulan` | `kode`, `tahun`, `bulan`, `nama`, `kategoriId`, `tanggalBelumPasti` |
| `KategoriKalender`, `SubkategoriKalender`, `WarnaLiturgi` | master kecil (kode, label, urutan, aktif; warna + hex) |

Catatan model:
- **Tanggal seharian = tipe date, bukan timestamp** (1 Jan 00.00 WIB tersimpan sebagai 31 Des 17.00 UTC bila memakai timestamp). Jam opsional terpisah. Pola ini sama dengan `KegiatanJadwal`.
- **Pengecualian tidak butuh tabel sendiri**: mengubah atau membatalkan satu kebaktian cukup mengubah barisnya (`diubahManual = true`, status Dibatalkan/Dipindah). Penggabungan dan perubahan jam massal dikelola lewat `PenyesuaianJadwal`.
- Penanda liturgi tampil sebagai label di hari itu dan di tiap kebaktian pada hari itu (gabungan **berdasarkan tanggal**, tidak ber-FK), sehingga "Minggu Prapaskah I" muncul pada ketiga ibadah 14 Feb.
- **Bentrok** hanya diperiksa untuk `Pelaksanaan` berjam, tidak Dibatalkan, ruang sama, rentang jam beririsan. Dengan tanggal dan jam terpisah, exclusion constraint Postgres tidak lagi langsung berlaku; opsi: kolom hasil-hitung `tstzrange` untuk baris berjam, atau pemeriksaan di service dalam transaksi dengan kunci penasihat. Putuskan saat skema dibuat.

## Fitur penggabungan ibadah (alur)
1. Admin memilih **Penyesuaian > Gabungkan ibadah**: pilih jadwal sumber (mis. Pagi + Siang), rentang tanggal (mis. 1 Jul sampai 31 Agu 2027), jam baru (08.00), durasi, ruang, alasan.
2. Sistem menampilkan **pratinjau**: Minggu mana yang terdampak, baris mana yang dibatalkan/diganti, dan apakah ada bentrok.
3. Setelah disetujui, generator **menggantikan** kebaktian sumber pada rentang itu dengan satu kebaktian gabungan (baris sumber ditandai Dibatalkan dengan alasan "digabung", tidak dihapus; riwayat tetap).
4. **Pengaman:** baris yang sudah memiliki catatan (kehadiran/persembahan) atau `diubahManual` tidak ditimpa tanpa konfirmasi eksplisit; penyesuaian dapat dibatalkan, dan jadwal asli kembali dihasilkan.
5. Generik: aturan yang sama dipakai untuk kategorial dan untuk perubahan jam di hari raya (Natal, Paskah).

## Impor berkas kalender 2027
- 62 baris menjadi **PenandaKalender** (kunci `kode` = id berkas, impor dapat diulang tanpa menggandakan). Kegiatan `gkj-jakarta` (22: 15 katekisasi, 6 sakramen perjamuan, 1 HUT) dapat dipromosikan menjadi Pelaksanaan berjam setelah jam dan tempatnya diketahui.
- 6 tema bulan menjadi **TemaBulan**; Hari Doa Alkitab ditandai `tanggalBelumPasti`.
- Default **Ruang Ibadah** berlaku untuk kebaktian/ibadah (jadwal rutin dan kegiatan ibadah seperti sakramen perjamuan, Sidi, Inisiasi). Katekisasi dan HUT GKJ Jakarta: tempat belum ditentukan. HUT Sinode, HUT PGI, Hari Reformasi, HPKD/HPII, dan tema bulan: penanda tanpa ruang.
- Ejaan dirapikan saat impor (Transfigurasi, Se-Dunia, Reguler). Butir "perlu konfirmasi" pada berkas tetap menjadi daftar periksa go-live.

## Catatan kebaktian (dicatat dulu, belum dibangun)
Satu catatan per `Pelaksanaan` kebaktian:
- **Kehadiran:** minimal jumlah; daftar nama per jemaat butuh keputusan (data warga ada di basis `api`, bukan `gkjj_kegiatan`; terkait QR absensi Sprint 13B). Simpan rujukan warga tanpa FK lintas basis.
- **Persembahan:** nilai rupiah (BigInt), kemungkinan per jenis (kolekte I/II, dst). **Data keuangan**: akses terbatas (bendahara/sekretariat), jangan terbuka untuk semua pengguna.
- **Petugas:** Pembawa Firman (PF) dan petugas pelayanan (liturgos, pemusik, kolektan, dst) sebagai baris (peran, nama, rujukan warga/pendeta opsional).
- Syarat yang sudah dipenuhi model: `Pelaksanaan` per tanggal dan per kebaktian (bukan hasil hitung), dan `id` stabil.

## Fase (revisi)
| Fase | Isi |
|---|---|
| **A1** | Tambah Ruang Ibadah Anak dan Ruang Remaja; master kategori/subkategori/warna; `PenandaKalender` + `TemaBulan` + impor berkas 2027; tampilan bulan |
| **A2** | `JadwalRutin` + generator `Pelaksanaan` 2027 (7 kebaktian); pemeriksaan bentrok untuk entri berjam; tampilan minggu per ruang |
| **A3** | `PenyesuaianJadwal`: gabung ibadah, ganti jam, libur; pratinjau dan pembatalan |
| **B** | Promosi kegiatan RKA ke Pelaksanaan, antrean "Belum dijadwalkan", saran slot kosong, dasbor cakupan |
| **C** | Endpoint publik, ICS, portal `my`, usulan UPK dan persetujuan sekretariat |
| **D** | Catatan kebaktian (kehadiran, persembahan, petugas); pinjam ruang pihak luar |

## Keputusan lanjutan (4 Des, jawaban Daru)
1. **Ruang Ibadah Anak** dan **Ruang Remaja** adalah ruangan terpisah dengan nama itu (ditambahkan ke seed; di produksi lewat menu Ruangan).
2. **Durasi** memakai usulan: ibadah umum 90 menit, kebaktian kategorial 60 menit (dapat diubah per jadwal).
3. **Pra Remaja tidak menjadi unit baru**: masuk Komisi Anak. Kebaktian Pra Remaja berunit Komisi Anak.
4. **Semua kebaktian dapat digabung**, termasuk menjadi satu kebaktian dalam satu hari (umum maupun kategorial). Bulan penggabungan ditentukan saat menyusun jadwal agenda ibadah, bukan ditetapkan di kode.
5. **Hari raya** (Natal, Jumat Agung, dst): belum dijawab; sementara dianggap diatur lewat penyesuaian per tanggal (A3).
6. **Kehadiran cukup jumlah** per ibadah (tanpa daftar nama, jadi tidak perlu rujukan ke basis warga).
7. **Persembahan** hanya dapat dilihat peran **Ministerium, Majelis, Kepala Kantor, dan Sekretariat**. Admin tidak termasuk kecuali ditetapkan lain (tanyakan saat fase D).
8. **HPKD** = Hari Perjamuan Kudus se-Dunia; **HPII** = Hari Pekabaran Injil Indonesia. Dirayakan bersamaan pada Minggu pertama Oktober dan menjadi **tema ibadah** pada ibadah Minggu itu (3 Okt 2027). Tercatat pada keterangan penanda EVT-2027-049.

Konsekuensi untuk model: tema ibadah berasal dari penanda pada tanggal yang sama (digabung berdasarkan tanggal, tidak ber-FK), sehingga HPKD/HPII otomatis tampil pada ketiga ibadah umum 3 Okt dan kebaktian kategorial hari itu.

## Status pengerjaan
| Fase | Status |
|---|---|
| Master ruangan | **Selesai (v0.9.0)** |
| **A1** | **Selesai di lokal (v0.10.0)**: master kategori/subkategori/warna, `PenandaKalender`, `TemaBulan`, impor 62 penanda + 6 tema (`npm run db:impor-kalender`), tampilan bulan, CRUD penanda. Belum: layar pengubah tema bulan dan master referensi (kategori/subkategori/warna masih hanya dari impor) |
| A2 | **Selesai di lokal (v0.11.0)**: `JadwalRutin` (7 kebaktian), `Pelaksanaan` per tanggal, generator idempoten (364 baris untuk 2027), pemeriksaan bentrok (server, kunci penasihat per ruangan), tampilan pekan per hari/per ruang, tab Jadwal rutin. Pelaksanaan boleh di luar gereja (`tempatLain`); master lokasi luar menyusul (B) |
| A3 | `PenyesuaianJadwal`: gabung ibadah, ganti jam, libur |
| B, C, D | Seperti tabel fase di atas; D memuat catatan kebaktian (jumlah hadir, persembahan, petugas) |

## Pertanyaan terbuka
1. Hari raya (Natal 24-25 Des, Jumat Agung, Paskah): jam ibadah khusus diatur per tanggal lewat penyesuaian, atau ada jadwal tetap tahunan?
2. Warna **Kamis Putih** (di berkas ungu) dan **Jumat Agung** (ungu, sedangkan "Kematian Tuhan Yesus" hitam pada hari yang sama): dipastikan oleh gereja.
3. Admin ikut melihat persembahan, atau hanya empat peran yang disebut?

## Keputusan 5 Des: urutan menuju portal `my`
- Disetujui **urutan 1**: A2 (jadwal ibadah) dulu, lalu endpoint publik `GET /api/publik/kalender` (+ jadwal ibadah), lalu portal `my` minimal. Warga melihat kalender gerejawi dan "Ibadah berikutnya" sekaligus; ICS dan Bagikan ke WhatsApp menyusul.
- Terbuka: (1) penanda ketikan sekretariat default Publik atau Internal (usulan: Publik, pilihan terlihat); (2) tanggal tentatif tampil publik berlabel "tentatif" atau disembunyikan; (3) warna Kamis Putih dan Jumat Agung dipastikan; (4) kolom `visibilitas` pada `PenandaKalender` dan `Pelaksanaan` ditambah sebelum endpoint publik.

## Catatan teknis A2
- Jam disimpan sebagai menit sejak tengah malam; tanggal bertipe DATE. Rentang bentrok setengah terbuka `[mulai, selesai)`.
- Bentrok dijaga di service dalam transaksi dengan `pg_advisory_xact_lock(7001, ruanganId)`, bukan exclusion constraint (butuh `btree_gist` dan hak superuser). Kunci ini cukup selama semua penulisan lewat API; penulisan langsung ke database melewatinya.
- Pembuatan jadwal: kandidat yang bentrok dilewati dan dilaporkan dengan alasan; baris yang sudah ada (apa pun statusnya) tidak disentuh. Ini dasar penggabungan ibadah di A3 (membatalkan baris sumber, membuat baris gabungan).

## Pembaruan 11 Des 2026: landasan portal (v0.12.0, lokal)
- Kolom `visibilitas` (PUBLIK / MASUK / INTERNAL, default PUBLIK) pada `PenandaKalender` dan `Pelaksanaan`; pilihan di formulir (Publik/Internal). Mengubah data tanpa mengirim kolom ini tidak menimpa nilainya.
- Endpoint publik di `kegiatan-api`: `GET /api/publik/beranda`, `/jadwal?dari&sampai`, `/kalender?dari&sampai`, `/kalender.ics`. Daftar putih field (dikunci `tests/routes/publik.route.test.ts`), hanya PUBLIK, cache 60 dtk, batas laju 120/menit/IP, CORS terbuka (GET).
- Default yang dipakai (usulan 5 Des, belum dibantah): penanda manual default Publik; tanggal tentatif tampil berlabel `tentatif: true`; dibatalkan tetap tampil; `keterangan` belum tayang (menunggu `deskripsiPublik`).
- Pemasangan: kolom berdefault, aman untuk `db push` biasa (tanpa SQL manual).
- Berikut: `apps/portal` (Sprint 14) membaca endpoint ini.

