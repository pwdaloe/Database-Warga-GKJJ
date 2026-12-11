// PM2 — portal jemaat my.gkjjakarta.org (apps/portal, Next.js SSR). Berkas TERPISAH agar reload portal
// tidak menyentuh proses jemaat maupun kegiatan.
// Jalankan: pm2 start deploy/ecosystem.portal.config.cjs   |   pm2 reload deploy/ecosystem.portal.config.cjs --update-env

module.exports = {
  apps: [
    {
      name: 'gkjj-portal',
      cwd: '/var/www/gkjj/apps/portal',
      script: '/var/www/gkjj/node_modules/.bin/next',
      args: 'start -p 3100',
      interpreter: 'none',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 3100,
        HOSTNAME: '127.0.0.1',
        // Portal membaca data publik lewat loopback (tidak lewat internet/Nginx).
        KEGIATAN_API_URL: 'http://127.0.0.1:4200',
      },
      error_file: '/var/log/pm2/gkjj-portal-error.log',
      out_file: '/var/log/pm2/gkjj-portal-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
