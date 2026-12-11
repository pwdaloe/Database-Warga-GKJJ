import type { Config } from 'tailwindcss'

// Palet dari desain portal (docs/desain-portal): navy, biru, latar langit.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { navy: '#0E2A63', biru: '#1458B4', langit: '#F4F8FC', garis: '#E3EAF3', teks: '#1B2B45', redup: '#55657D', merah: '#C0392B' },
      fontFamily: { sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'] },
      boxShadow: { kartu: '0 2px 12px rgba(14,42,99,.06)' },
    },
  },
  plugins: [],
}

export default config
