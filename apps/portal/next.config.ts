import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // noindex sampai peluncuran (Sprint 17) dan persetujuan pemilik; hapus header ini dan robots.ts saat go-live.
  // Paket bersama monorepo ditulis sebagai sumber TypeScript.
  transpilePackages: ['@gkjj/markdown-aman'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
}

export default nextConfig
