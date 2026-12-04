import clsx from 'clsx'
import Link from 'next/link'

/** Tab antar halaman kalender dan master ruangan. */
export function NavKalender({ aktif }: { aktif: 'kalender' | 'jadwal' | 'ruangan' }) {
  const t = [{ k: 'kalender', l: 'Kalender', h: '/kalender' }, { k: 'jadwal', l: 'Jadwal', h: '/jadwal' }, { k: 'ruangan', l: 'Ruangan', h: '/ruangan' }] as const
  return (
    <div role="tablist" className="flex w-max gap-1 rounded-xl bg-gray-100 p-1">
      {t.map((x) => (
        <Link key={x.k} href={x.h} role="tab" aria-selected={aktif === x.k} className={clsx('flex min-h-[40px] items-center rounded-lg px-4 text-sm', aktif === x.k ? 'bg-white font-medium shadow-sm' : 'text-gray-600')}>{x.l}</Link>
      ))}
    </div>
  )
}
