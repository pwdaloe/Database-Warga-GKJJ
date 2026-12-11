/** Konfigurasi situs dari environment. NEXT_PUBLIC_* ditanam saat build. */
export const URL_APLIKASI = (process.env['NEXT_PUBLIC_APP_URL'] ?? 'http://localhost:3000').replace(/\/$/, '')
export const URL_KEGIATAN = (process.env['NEXT_PUBLIC_KEGIATAN_URL'] ?? 'http://localhost:4200').replace(/\/$/, '')
export const URL_MASUK = `${URL_APLIKASI}/login`
export const URL_ICS = `${URL_KEGIATAN}/api/publik/kalender.ics`
export const URL_ICS_WEBCAL = URL_ICS.replace(/^https?:/, 'webcal:')
export const LOKASI_GEREJA = 'GKJ Jakarta – Rawamangun'
