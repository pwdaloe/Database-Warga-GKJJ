import type { MetadataRoute } from 'next'

// Hapus bersama header X-Robots-Tag di next.config.ts saat peluncuran (setelah persetujuan pemilik).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } }
}
