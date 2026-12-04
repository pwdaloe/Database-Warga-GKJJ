/**
 * Mengisi master kalender dan penanda/tema 2027 (idempoten; hanya menambah, tidak menimpa).
 *   npm run db:impor-kalender
 * Aman dijalankan di produksi: tidak menyentuh tabel RKA dan tidak membutuhkan password admin.
 */
import 'dotenv/config'
import { prisma } from '../src/utils/prisma.js'
import { isiKalender } from '../prisma/kalenderSeed.js'

isiKalender(prisma)
  .then(({ penanda, tema }) => console.log(`✓ Kalender: ${penanda} penanda baru, ${tema} tema bulan baru (yang sudah ada dilewati).`))
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
