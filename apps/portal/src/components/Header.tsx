import Link from 'next/link'
import { URL_MASUK } from '@/lib/situs'

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-garis bg-white">
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-5">
        <Link href="/" aria-label="GKJ Jakarta, beranda" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-gkj.jpg" alt="" width={36} height={36} className="h-9 w-9 rounded-[10px] object-cover" />
          <span className="text-[17px] font-extrabold tracking-wide text-navy">GKJ JAKARTA</span>
        </Link>
        <a href={URL_MASUK} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-bold text-biru">Masuk</a>
      </div>
    </header>
  )
}
