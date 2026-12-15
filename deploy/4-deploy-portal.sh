#!/bin/bash
# =============================================================
# GKJJ — Deploy / update PORTAL JEMAAT (my.gkjjakarta.org, apps/portal)
#
#   bash /var/www/gkjj/deploy/4-deploy-portal.sh
#
# Portal hanya web (SSR), tanpa database dan tanpa migrasi. TIDAK menyentuh proses jemaat maupun kegiatan.
# Prasyarat: kegiatan-api sudah v0.12.0 ke atas (endpoint /api/publik); pertama kali: lihat DEPLOY_PORTAL.md.
# Variabel opsional: FORCE_MEMORI=1 (lewati pagar memori), SKIP_API_CHECK=1 (lewati cek endpoint publik).
# =============================================================
set -euo pipefail

APP_DIR="/var/www/gkjj"
APP_USER="gkjj"
WEB_DIR="$APP_DIR/apps/portal"
API_LOKAL="${KEGIATAN_API_URL:-http://127.0.0.1:4200}"
MIN_TERSEDIA_MB="${MIN_TERSEDIA_MB:-1500}"   # build Next.js memakai heap hingga 1400 MB

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

cd "$APP_DIR"
[ -f "$WEB_DIR/.env.production" ] || error "$WEB_DIR/.env.production belum ada. Salin: cp deploy/env.portal.production apps/portal/.env.production && chown $APP_USER:$APP_USER apps/portal/.env.production"
grep -q '^NEXT_PUBLIC_KEGIATAN_URL=https://' "$WEB_DIR/.env.production" || error "NEXT_PUBLIC_KEGIATAN_URL di .env.production harus alamat https publik (bukan localhost)."

# Pagar memori: build berebut RAM dengan proses yang sedang melayani jemaat dan kegiatan.
TERSEDIA="$(free -m | awk '/^Mem:/ {print $7}')"
info "Memori tersedia: ${TERSEDIA} MB (minimal ${MIN_TERSEDIA_MB} MB untuk build)."
if [ "${TERSEDIA:-0}" -lt "$MIN_TERSEDIA_MB" ] && [ "${FORCE_MEMORI:-0}" != "1" ]; then
  error "Memori tersedia kurang dari ${MIN_TERSEDIA_MB} MB; build dibatalkan agar proses lain tidak dimatikan OOM. Hentikan beban lain atau jalankan ulang dengan FORCE_MEMORI=1 bila yakin."
fi

# Endpoint publik harus hidup SEBELUM portal dipasang, kalau tidak portal hanya menampilkan "belum dapat dimuat".
if [ "${SKIP_API_CHECK:-0}" != "1" ]; then
  curl -fs -o /dev/null "$API_LOKAL/api/publik/beranda" || error "$API_LOKAL/api/publik/beranda tidak menjawab 200. Deploy kegiatan v0.12.0+ dulu (bash deploy/3-deploy-kegiatan.sh)."
  info "Endpoint publik kegiatan-api OK."
fi

# ── 1. Kode terbaru ───────────────────────────────────────────
info "Pull kode terbaru..."
chown -R "$APP_USER:$APP_USER" "$APP_DIR/.git"
sudo -u "$APP_USER" git checkout -- package-lock.json
sudo -u "$APP_USER" git pull origin main
VERSI="$(sudo -u "$APP_USER" git rev-parse --short HEAD)"
info "Versi: $VERSI"

# ── 2. Dependensi ─────────────────────────────────────────────
info "Install dependensi..."
sudo -u "$APP_USER" npm install --legacy-peer-deps
sudo -u "$APP_USER" git checkout -- package-lock.json

# ── 3. Build (berurutan, satu proses; bukan bersamaan dengan build lain) ──
# Cache halaman Next.js (.next/server/route-cache) ditulis saat runtime oleh proses PM2 (root) dan tidak ikut terganti oleh build.
# Sisa cache lama membuat HTML basi (merujuk chunk JS yang sudah tidak ada) tetap disajikan -> "Application error" di browser
# yang belum punya chunk lama di cache-nya. Hapus selalu sebelum build (skrip ini berjalan sebagai root).
rm -rf "$WEB_DIR/.next/server/route-cache"
[ -e "$WEB_DIR/.next" ] && chown -R "$APP_USER:$APP_USER" "$WEB_DIR/.next"
info "Build portal (Next.js)..."
cd "$WEB_DIR"
sudo -u "$APP_USER" env NODE_OPTIONS="--max-old-space-size=1400" npm run build

# ── 4. PM2 (hanya proses portal) ──────────────────────────────
cd "$APP_DIR"
info "Restart proses portal..."
if pm2 describe gkjj-portal >/dev/null 2>&1; then
  pm2 reload deploy/ecosystem.portal.config.cjs --update-env
else
  pm2 start deploy/ecosystem.portal.config.cjs
fi
pm2 save

SIAP=0
for _ in $(seq 1 30); do curl -fs -o /dev/null "http://127.0.0.1:3100/" && { SIAP=1; break; }; sleep 1; done
[ "$SIAP" = "1" ] || error "Portal belum merespons setelah 30 detik (cek: pm2 logs gkjj-portal)."

# Halaman depan mungkin 200 walau data gagal dimuat (pemberitahuan ramah): pastikan data benar-benar tampil.
if curl -fs "http://127.0.0.1:3100/" | grep -q "Ibadah Berikutnya\|Jadwal ibadah belum tersedia"; then
  info "Portal menampilkan data."
else
  warn "Portal hidup tetapi tidak menampilkan data ibadah (API tidak terbaca?). Cek: curl -s $API_LOKAL/api/publik/beranda | head -c 300"
fi

echo ""
echo -e "${GREEN}✅ Deploy portal selesai (versi $VERSI)${NC}"
pm2 status
free -m | head -2
echo "Cek lokal : curl -sI http://127.0.0.1:3100/ | head -n 3"
echo "URL       : https://my.gkjjakarta.org   (setelah blok Nginx dipasang, lihat DEPLOY_PORTAL.md bagian 4)"
