---
name: relocate-project
description: Asesmen, pemindahan, dan verifikasi folder project (default Database Warga GKJJ dari ~/Documents ke ~/Projects) beserta konfigurasi Docker Compose, volume Postgres/Redis, path absolut di dokumen/skrip, dan memory Claude. Gunakan saat user minta memindahkan, me-rename, atau relokasi folder project.
---

# Relocate Project — Pindah Folder dengan Docker Tetap Jalan

Argumen opsional: `<OLD_PATH> <NEW_PATH>`. Default project ini:
- OLD = `/Users/purwandaru/Documents/Database Warga GKJJ`
- NEW = `/Users/purwandaru/Projects/Database Warga GKJJ` (nama folder SAMA, supaya volume Docker tidak berubah)

## Aturan
- Fase 1 hanya membaca. Jangan mengubah apa pun sebelum user menyetujui laporan asesmen.
- Konfirmasi ke user sebelum: menghentikan container, `mv`, mengubah file, memindahkan memory Claude, dan menghapus apa pun (backup, folder lama, volume).
- JANGAN PERNAH `docker compose down -v`, `docker volume rm`, atau `docker system prune`. Volume = data warga (~2000 record).
- Jangan commit/push kecuali diminta (lihat CLAUDE.md).
- Idealnya `mv` dijalankan dari terminal di luar folder project. Sesi Claude yang cwd-nya di OLD akan kehilangan cwd setelah `mv`; setelah Fase 4, minta user membuka ulang Claude Code/VS Code di NEW lalu lanjut dari Fase 5 (skill ini idempoten, jadi Fase 1 bisa dijalankan ulang untuk melihat status).

## Konsep kunci (kenapa Docker bisa rusak)
1. **Nama project Compose** = nama folder (lowercase, tanpa spasi/simbol), mis. `Database Warga GKJJ` -> `databasewargagkjj`. Volume bernama `<project>_<volume>`, mis. `databasewargagkjj_postgres_data`. Nama folder sama = volume sama = data aman. Nama folder berbeda = volume kosong baru, data lama "hilang" (sebenarnya yatim).
2. `container_name:` tetap (`gkjj-postgres`, `gkjj-redis`) berarti tidak boleh ada dua instance. Compose di folder baru akan bentrok dengan container lama yang masih ada (stopped sekalipun) bila label working_dir berbeda; hapus container lama (bukan volume) setelah `down`.
3. Bind mount relatif (`./x:/y`) ikut pindah otomatis; bind mount absolut dan `.env` berisi path absolut tidak.
4. Cache yang menyimpan path absolut: `.next/`, `.turbo/`, `*.tsbuildinfo`, Prisma client hasil generate. Bersihkan/regenerasi.
5. Memory dan riwayat Claude disimpan di `~/.claude/projects/<path dengan "/" dan spasi diganti "-">`.

## Fase 1 — Asesmen (read-only)
Jalankan dan kumpulkan hasilnya, lalu laporkan ke user dalam tabel ringkas (OK / Perlu aksi):

```bash
OLD="/Users/purwandaru/Documents/Database Warga GKJJ"
NEW="/Users/purwandaru/Projects/Database Warga GKJJ"
cd "$OLD"

# 1. Tujuan aman?
[ -e "$NEW" ] && echo "BLOCKER: NEW sudah ada" || echo "NEW kosong: OK"
[ -d "$(dirname "$NEW")" ] && echo "parent NEW ada" || echo "parent NEW belum ada (perlu mkdir -p)"
df "$OLD" "$(dirname "$NEW")" | awk 'NR>1{print $1}' | sort -u   # 1 baris = filesystem sama, mv instan

# 2. Git
git status --short; git remote -v; git stash list

# 3. Docker: compose, project name, container, volume, port
docker compose config --format json | head -c 4000
docker ps -a --format '{{.Names}}\t{{.Status}}\t{{.Label "com.docker.compose.project.working_dir"}}' | grep -i "gkjj-\|warga"
docker volume ls --format '{{.Name}}' | grep -i "databasewargagkjj"
grep -nE "container_name|ports:|- \"[0-9]+:|\./|/Users/" docker-compose.yml
lsof -nP -iTCP:5435 -iTCP:6379 -sTCP:LISTEN 2>/dev/null   # port dipakai siapa

# 4. Path absolut tertanam (kecuali node_modules/.git/cache)
grep -rIn "Documents/Database Warga\|Documents/Database%20Warga" . \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.next --exclude-dir=.turbo | cut -c1-160
grep -rIn "/Users/purwandaru" apps/*/.env* .env* 2>/dev/null   # env berisi path?

# 5. Proses & penjadwal yang menunjuk OLD
ps aux | grep -i "Database Warga GKJJ" | grep -v grep
grep -rl "Database Warga GKJJ" ~/Library/LaunchAgents /Library/LaunchDaemons 2>/dev/null
crontab -l 2>/dev/null | grep -i "warga"

# 6. Duplikat Finder/iCloud & ukuran
ls -d *" 2" 2>/dev/null; du -sh node_modules .git 2>/dev/null

# 7. Memory Claude
ls -d ~/.claude/projects/*Database-Warga-GKJJ* 2>/dev/null
```

Klasifikasikan tiap hasil grep (langkah 4): **path fungsional** (kode, skrip, env, compose, `schema.prisma` generator output) wajib diperbaiki; **teks dokumentasi** (mis. contoh `cd "..."`) diganti; **teks historis** (CHANGELOG, RETRO, sprints, learning_log) diganti hanya karena user sudah memilih mengubahnya. Perhatikan: mungkin sebagian hit hanya nama folder tanpa `Documents/`, yang tidak perlu diubah.

Hentikan di sini, tampilkan laporan + rencana, dan minta persetujuan.

## Fase 2 — Backup (wajib sebelum menyentuh apa pun)
Pastikan container postgres jalan (`docker compose up -d postgres` bila perlu; ini tidak mengubah data).

```bash
BK=~/Backups/gkjj-relocate-$(date +%Y%m%d-%H%M%S); mkdir -p "$BK"
docker exec gkjj-postgres pg_dump -U gkjj -d gkjj_db -Fc > "$BK/gkjj_db.dump"
# Baseline untuk dibandingkan nanti
docker exec gkjj-postgres psql -U gkjj -d gkjj_db -At -c \
 "select relname, n_live_tup from pg_stat_user_tables order by 1" > "$BK/rowcounts.before.txt"
docker exec gkjj-postgres psql -U gkjj -d gkjj_db -At -c "select count(*) from warga" >> "$BK/rowcounts.before.txt" 2>/dev/null
cp apps/api/.env "$BK/api.env.bak"; cp apps/web/.env.local "$BK/web.env.local.bak" 2>/dev/null
ls -lh "$BK"; pg_restore -l "$BK/gkjj_db.dump" | head -5   # validasi dump terbaca
```
Backup berisi data warga dan secret: simpan di luar folder project, jangan di-commit, dan jangan unggah ke mana pun.

## Fase 3 — Hentikan
Dengan persetujuan user:
```bash
cd "$OLD"
# hentikan dev server (npm run dev / turbo / node) yang berjalan dari OLD
docker compose down            # TANPA -v : container hilang, volume tetap
docker volume ls | grep databasewargagkjj   # pastikan volume MASIH ada
```

## Fase 4 — Pindahkan
```bash
mkdir -p "$(dirname "$NEW")"
mv "$OLD" "$NEW"
ls -a "$NEW" | head; cd "$NEW" && git status --short && git log -1 --oneline
```
Bila filesystem berbeda, `mv` menyalin lalu menghapus; pastikan selesai tanpa error sebelum lanjut. Jangan hapus OLD secara manual dengan `rm`.

## Fase 5 — Perbarui referensi
Dari `$NEW`:
```bash
# a. Hapus cache yang memuat path lama
rm -rf apps/web/.next apps/api/dist .turbo apps/*/.turbo
# b. Ganti path absolut (cek dulu dengan grep, ganti hanya hit yang disetujui)
grep -rIl "Documents/Database Warga GKJJ" . --exclude-dir=node_modules --exclude-dir=.git \
  | xargs sed -i '' 's#/Users/purwandaru/Documents/Database Warga GKJJ#/Users/purwandaru/Projects/Database Warga GKJJ#g'
# c. Memory & riwayat Claude (tutup sesi Claude lama dulu)
OLDM=~/.claude/projects/-Users-purwandaru-Documents-Database-Warga-GKJJ
NEWM=~/.claude/projects/-Users-purwandaru-Projects-Database-Warga-GKJJ
[ -e "$NEWM" ] && echo "BLOCKER: $NEWM sudah ada, gabungkan manual" || mv "$OLDM" "$NEWM"
# d. File memory yang menyebut path lama
grep -rl "Documents/Database Warga" "$NEWM" | xargs sed -i '' 's#Documents/Database Warga GKJJ#Projects/Database Warga GKJJ#g'
# e. Regenerasi artefak
npm run db:generate --workspace apps/api
```
Catatan: `docs/final-import-pengguna.xlsx` (untracked) dan `apps/web/tsconfig.tsbuildinfo` ikut pindah; jangan dianggap perubahan baru dari pemindahan. Setelah sed, tinjau `git diff --stat` dan beri tahu user file mana yang berubah. Bila ada skrip AppleScript/launchd/cron yang menunjuk path lama, perbarui juga dan muat ulang agent-nya.

## Fase 6 — Verifikasi (semua harus lulus)
```bash
cd "$NEW"
docker compose config -q && echo "compose valid"
docker compose up -d
docker compose ps                                      # postgres healthy, redis up
docker inspect gkjj-postgres --format '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}'  # == NEW
docker inspect gkjj-postgres --format '{{range .Mounts}}{{.Name}}{{end}}'   # == databasewargagkjj_postgres_data
docker exec gkjj-postgres pg_isready -U gkjj -d gkjj_db
docker exec gkjj-postgres psql -U gkjj -d gkjj_db -At -c \
 "select relname, n_live_tup from pg_stat_user_tables order by 1" | diff - "$BK/rowcounts.before.txt" && echo "row count sama"
docker exec gkjj-redis redis-cli ping
npm run type-check --workspace apps/api
npm run build                                          # turbo build api + web
git status --short                                     # tidak ada perubahan tak terduga
git remote -v
```
Lalu jalankan app (`npm run dev`), cek API health endpoint dan halaman login web, dan (bila ada akses UI) login lalu buka daftar warga untuk memastikan data tampil. Gunakan skill `run` bila perlu. Jika row count berbeda atau volume baru terbuat (`docker volume ls` menunjukkan volume dengan nama tak terduga), STOP dan pulihkan dari dump:
```bash
docker exec -i gkjj-postgres pg_restore -U gkjj -d gkjj_db --clean --if-exists < "$BK/gkjj_db.dump"
```

## Fase 7 — Rapikan (tanya user dulu untuk tiap penghapusan)
- Konfirmasi OLD tidak ada lagi: `ls "$OLD"` harus gagal.
- Duplikat `node_modules 2`, `.gitignore 2`, `.prettierrc 2`: tawarkan untuk dihapus, jangan hapus otomatis.
- Simpan backup `$BK` setidaknya beberapa hari; tanyakan sebelum menghapus.
- Buka ulang VS Code/Claude Code di `$NEW`; pastikan `/memory` menampilkan memory lama.
- Deploy VPS (PM2/Nginx, `DEPLOY.md`) tidak terpengaruh karena memakai path server, bukan path lokal.

## Format laporan akhir
Tabel: tiap fase, status (lulus/gagal/dilewati), bukti singkat (output kunci), dan daftar tindak lanjut untuk user.
