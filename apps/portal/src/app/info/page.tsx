import type { Metadata } from 'next'
import Link from 'next/link'
import { Gagal, Kartu, Kosong } from '@/components/Komponen'
import { ambilInfo } from '@/lib/data'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Info Gereja' }

export default async function Info() {
  const info = await ambilInfo()
  return (
    <>
      <h1 className="px-1 pt-2 text-2xl font-extrabold text-navy">Info Gereja</h1>
      <p className="px-1 text-sm text-redup">Jam pelayanan, tata cara persembahan, dan informasi tetap lainnya.</p>
      {!info ? (
        <Gagal />
      ) : info.halaman.length === 0 ? (
        <Kartu><Kosong>Belum ada informasi.</Kosong></Kartu>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {info.halaman.map((h) => (
            <li key={h.slug}>
              <Link href={`/info/${h.slug}`} className="flex min-h-[56px] items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-3 text-[15px] font-bold text-navy shadow-kartu">
                {h.judul}
                <span aria-hidden className="text-biru">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
