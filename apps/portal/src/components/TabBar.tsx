'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Clock, Home, Info } from './ikon'

const TAB = [
  { href: '/', label: 'Beranda', Ikon: Home },
  { href: '/jadwal', label: 'Jadwal', Ikon: Clock },
  { href: '/kalender', label: 'Kalender', Ikon: CalendarDays },
  { href: '/info', label: 'Info', Ikon: Info },
] as const

/** Navigasi bawah (ibu jari): empat tujuan utama, tanpa menu bersarang. */
export function TabBar() {
  const path = usePathname()
  return (
    <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-xl">
        {TAB.map(({ href, label, Ikon }) => {
          const aktif = href === '/' ? path === '/' : path.startsWith(href)
          return (
            <li key={href} className="flex-1">
              <Link href={href} aria-current={aktif ? 'page' : undefined} className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${aktif ? 'text-biru' : 'text-redup'}`}>
                <Ikon className="h-6 w-6" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
