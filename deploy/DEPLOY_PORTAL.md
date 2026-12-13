# Memasang portal jemaat my.gkjjakarta.org di VPS

Memasang **`apps/portal`** (web SSR :3100) menggantikan halaman "sedang disiapkan" untuk `my`. Portal **hanya web**: tanpa database dan tanpa migrasi; ia membaca endpoint publik `kegiatan-api` (`/api/publik/*`, :4200) lewat loopback. Aplikasi jemaat dan kegiatan tidak diubah kecuali pembaruan kegiatan ke v0.12.0 pada langkah 2.

Jalankan di VPS sebagai `root`, satu langkah demi satu, dan tempel hasilnya bila ada yang janggal. **Deploy hanya pada jadwal sepi dan setelah disetujui Daru** (entry data sedang berjalan).

Berkas: `4-deploy-portal.sh`, `ecosystem.portal.config.cjs`, `nginx-my.prod.conf`, `env.portal.production`.

## 0. Cek kapasitas (baca-saja) — wajib sebelum langkah lain

```bash
free -m; swapon --show; nproc
pm2 list
pm2 jlist | python3 -c "import sys,json;[print(p['name'],round(p['monit']['memory']/1048576),'MB') for p in json.load(sys.stdin)]"
ps -eo rss,comm --sort=-rss | head -8        # termasuk Postgres dan nginx
df -h /
```

Pegangan: kolom **available** pada `free -m` ≥ **1500 MB** untuk build (heap Next dibatasi 1400 MB; terukur di lokal sekitar 580 MB). Proses portal sendiri diperkirakan 70–200 MB (batas restart 300 MB). Skrip deploy menolak build bila available di bawah 1500 MB (`FORCE_MEMORI=1` untuk melewati; jangan kecuali yakin). Tanpa swap: tambah swap 2 GB lebih dulu (`docs/PLATFORM.md` bagian 5).

## 1. Tinjau visibilitas data (sebelum apa pun tayang)

Mulai v0.12.0 **semua penanda dan kegiatan berjam otomatis Publik**. Tinjau dulu di aplikasi (Kalender > Jadwal, bagian "Siapa yang dapat melihat") atau lewat SQL baca-saja setelah langkah 2:

```bash
sudo -u postgres psql gkjj_kegiatan -c "SELECT id, tanggal, nama, status FROM pelaksanaan WHERE visibilitas='PUBLIK' AND jadwal_rutin_id IS NULL ORDER BY tanggal;"
sudo -u postgres psql gkjj_kegiatan -c "SELECT id, tanggal_mulai, nama, sumber FROM penanda_kalender WHERE visibilitas='PUBLIK' AND sumber='MANUAL' ORDER BY tanggal_mulai;"
```

Yang tidak boleh tayang (rapat majelis/pengurus dst.) diubah ke **Internal** lewat formulirnya. Yang tayang hanya nama, tanggal, jam, tempat, penyelenggara, status; keterangan tidak pernah tayang.

**Jadwal Desember 2026:** templat jadwal rutin berlaku mulai **2027-01-01**, jadi sebelum 3 Januari 2027 portal tidak punya ibadah untuk ditampilkan (beranda menunjuk Minggu 3 Januari). Bila ingin tayang lebih awal: ubah "berlaku dari" ketujuh templat (Jadwal > Jadwal rutin), lalu "Buat jadwal 2026" (membuat seluruh 2026; yang sudah lewat tidak berbahaya). Atau cukup tayang mulai Januari.

## 2. Deploy kegiatan v0.12.0 (endpoint publik + kolom visibilitas)

```bash
cd /var/www/gkjj && bash deploy/3-deploy-kegiatan.sh
curl -s http://127.0.0.1:4200/api/publik/beranda | head -c 300; echo
```

`db push` hanya menambah satu enum dan dua kolom berdefault (aman; backup otomatis sebelum push). Setelah ini bar "Pembaruan sedang berlangsung" tampil beberapa menit di aplikasi kegiatan. Endpoint publik sudah dapat diakses dari internet lewat `https://kegiatan.gkjjakarta.org/api/publik/...` (tanpa login; hanya data Publik).

## 3. Deploy portal (belum terlihat publik)

```bash
cd /var/www/gkjj
cp deploy/env.portal.production apps/portal/.env.production
chown gkjj:gkjj apps/portal/.env.production
bash deploy/4-deploy-portal.sh
curl -sI http://127.0.0.1:3100/ | head -n 3
```

Skrip: cek `.env.production`, pagar memori, cek endpoint publik hidup, pull, install, build berurutan, PM2 `gkjj-portal`, tunggu hidup, pastikan data tampil. Tempel keluaran bagian akhir.

## 4. Mengalihkan domain dari landing ke portal

Aman bila berurutan; `jemaat`, `api`, `kegiatan`, `majelis` tidak berubah.

```bash
cd /var/www/gkjj
bash deploy/ganti-landing.sh my.gkjjakarta.org               # cadangkan + buang blok landing domain ini
cp deploy/nginx-my.prod.conf /etc/nginx/sites-available/my.gkjjakarta.org
ln -sf /etc/nginx/sites-available/my.gkjjakarta.org /etc/nginx/sites-enabled/
nginx -t
```

**Lanjutkan hanya bila `nginx -t` lulus.** Bila gagal: `cp /etc/nginx/sites-available/landing.gkjjakarta.org.bak.<waktu> /etc/nginx/sites-available/landing.gkjjakarta.org` dan `rm /etc/nginx/sites-enabled/my.gkjjakarta.org`, lalu tempel pesannya.

```bash
systemctl reload nginx
curl -sI https://my.gkjjakarta.org/ | head -n 5
curl -s https://my.gkjjakarta.org/ | grep -o "Ibadah Berikutnya" | head -1
curl -s -o /dev/null -w "ics: %{http_code} %{content_type}\n" "https://kegiatan.gkjjakarta.org/api/publik/kalender.ics"
for d in jemaat api kegiatan majelis; do printf "$d: "; curl -s -o /dev/null -w "%{http_code}\n" https://$d.gkjjakarta.org; done
```

Hasil: portal 200 dengan `x-robots-tag: noindex`, ICS `text/calendar`, domain lain tetap normal. Buka dari HP: Beranda, Jadwal (filter dan lajur tanggal), Kalender (ganti bulan, "Langganan").

## 5. Setelah tayang

- Tetap **noindex** sampai Daru menyetujui peluncuran (konten awal terisi dan visibilitas sudah ditinjau). Peluncuran = hapus tiga tempat: header di `apps/portal/next.config.ts`, `apps/portal/src/app/robots.ts`, dan `add_header X-Robots-Tag` di `nginx-my.prod.conf`; lalu deploy ulang.
- Batas laju endpoint publik 120/menit **per IP**; portal memanggil dari loopback sehingga seluruh pengunjung berbagi satu "IP". Aman karena hasil di-cache 60 detik di portal (hanya beberapa permintaan unik per menit). Bila kelak ada pencarian atau halaman detail dinamis, naikkan batasnya atau teruskan IP asli.
- Pantau: `pm2 logs gkjj-portal --lines 50`, `free -m`, `pm2 monit` beberapa hari pertama.

## Pembaruan v0.13.0 (info portal, pelayan firman, siaran)

Tidak ada perubahan Nginx. Urutan (jadwal sepi, atas persetujuan):

```bash
cd /var/www/gkjj && sudo -u gkjj git pull origin main
bash deploy/3-deploy-kegiatan.sh     # db push menambah tabel halaman_info + kolom pelayan dan siaran; seed mengisi 5 draf (tersembunyi)
bash deploy/4-deploy-portal.sh       # npm ci memasang paket workspace baru packages/markdown-aman
```

Sesudahnya:
```bash
# tandai kebaktian yang disiarkan (atau centang di Jadwal rutin)
sudo -u postgres psql -P pager=off gkjj_kegiatan -c "UPDATE jadwal_rutin SET siaran=true WHERE kode IN ('RUTIN-IBADAH-PAGI','RUTIN-IBADAH-SIANG');"
curl -s http://127.0.0.1:4200/api/publik/info; echo      # halaman: [] sampai ada yang diterbitkan
curl -sI http://127.0.0.1:3100/info | head -n 3
```
Lalu di aplikasi kegiatan: **Info Portal** > isi tautan siaran, alamat, dan Maps; periksa lima draf dan terbitkan yang siap.

## Pembaruan berikutnya

`bash deploy/4-deploy-portal.sh` (kegiatan-api yang berubah: `bash deploy/3-deploy-kegiatan.sh` lebih dulu).

## Rollback

```bash
# kembalikan domain ke landing
rm -f /etc/nginx/sites-enabled/my.gkjjakarta.org
cp /etc/nginx/sites-available/landing.gkjjakarta.org.bak.<waktu> /etc/nginx/sites-available/landing.gkjjakarta.org
nginx -t && systemctl reload nginx
# hentikan portal (tidak ada data yang hilang; portal tanpa database)
pm2 delete gkjj-portal && pm2 save
```

Aplikasi kegiatan v0.12.0 tidak perlu di-rollback: kolom `visibilitas` tidak mengganggu versi lama.

## Catatan

- `NEXT_PUBLIC_*` ditanam saat build: mengubah `.env.production` berarti menjalankan ulang `4-deploy-portal.sh`.
- Tombol **Masuk** membuka `https://jemaat.gkjjakarta.org/login` (belum ada SSO; `docs/PLATFORM.md` P1). Langganan kalender memakai alamat kegiatan yang publik.
- Bila API kegiatan mati, portal tetap hidup dan menampilkan "Informasi belum dapat dimuat" (tidak 502).
