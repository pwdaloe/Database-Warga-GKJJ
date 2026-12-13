import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Paket bersama monorepo ditulis sebagai sumber TypeScript.
  transpilePackages: ['@gkjj/markdown-aman'],
  // Aplikasi internal pengurus: jangan diindeks, jangan dibingkai situs lain.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
