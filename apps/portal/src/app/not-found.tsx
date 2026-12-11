import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="mt-10 text-center">
      <h1 className="text-2xl font-extrabold text-navy">Halaman tidak ditemukan</h1>
      <Link href="/" className="mt-4 inline-flex min-h-[46px] items-center rounded-xl bg-biru px-5 text-sm font-bold text-white">Ke beranda</Link>
    </section>
  )
}
