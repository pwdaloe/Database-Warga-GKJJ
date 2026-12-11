import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/Header'
import { TabBar } from '@/components/TabBar'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', weight: ['400', '500', '600', '700', '800'] })

export const metadata: Metadata = {
  title: { default: 'GKJ Jakarta', template: '%s · GKJ Jakarta' },
  description: 'Jadwal ibadah, kegiatan, dan kalender gerejawi GKJ Jakarta.',
  robots: { index: false, follow: false },
  icons: { icon: '/logo-gkj.jpg', apple: '/logo-gkj.jpg' },
}
export const viewport: Viewport = { themeColor: '#0E2A63', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${jakarta.variable} font-sans antialiased`}>
        <Header />
        <main className="mx-auto w-full max-w-xl px-3 pb-28 pt-3">{children}</main>
        <TabBar />
      </body>
    </html>
  )
}
