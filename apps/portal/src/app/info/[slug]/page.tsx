import { MarkdownAman } from '@gkjj/markdown-aman'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Gagal } from '@/components/Komponen'
import { ambilHalaman } from '@/lib/data'
import { tanggalPanjang } from '@/lib/tanggal'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const h = await ambilHalaman((await params).slug)
  return { title: h && h !== 'tidak-ada' ? h.judul : 'Info Gereja' }
}

export default async function HalamanInfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const h = await ambilHalaman((await params).slug)
  if (h === 'tidak-ada') notFound()
  if (!h) return <Gagal />
  return (
    <article>
      <Link href="/info" className="inline-flex min-h-[44px] items-center text-[13px] font-bold text-biru">← Info Gereja</Link>
      <div className="rounded-[20px] bg-white p-4 shadow-kartu">
        <h1 className="text-[22px] font-extrabold leading-tight text-navy">{h.judul}</h1>
        <MarkdownAman teks={h.isi} className="mt-3" />
        <p className="mt-4 text-xs text-redup">Diperbarui {tanggalPanjang(h.diubah)}</p>
      </div>
    </article>
  )
}
