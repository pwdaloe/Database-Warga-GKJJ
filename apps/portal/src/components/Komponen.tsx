import type { ReactNode } from 'react'
import type { Acara, Penanda } from '@/lib/tipe'
import { jamIndo } from '@/lib/tanggal'
import { Pin } from './ikon'

export function Kartu({ judul, aksi, children, className = '' }: { judul?: string; aksi?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-3 rounded-[20px] bg-white p-4 shadow-kartu ${className}`}>
      {(judul || aksi) && (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          {judul && <h2 className="text-[19px] font-extrabold text-navy">{judul}</h2>}
          {aksi}
        </div>
      )}
      {children}
    </section>
  )
}

export function Gagal({ children = 'Informasi belum dapat dimuat. Silakan coba lagi beberapa saat lagi.' }: { children?: ReactNode }) {
  return <p role="status" className="mt-3 rounded-2xl bg-[#FFF1D6] p-4 text-sm font-medium text-[#7A4A06]">{children}</p>
}

export function Kosong({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-redup">{children}</p>
}

/** Label penanda kalender: titik warna liturgi + nama. Warna tidak menjadi satu-satunya penanda (nama selalu tertulis). */
export function ChipPenanda({ p }: { p: Penanda }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-langit px-2.5 py-1 text-xs font-semibold text-navy">
      <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10" style={{ background: p.warna?.hex ?? '#C9D3E0' }} />
      {p.nama}
      {p.tentatif && <span className="font-medium text-redup">(tentatif)</span>}
    </span>
  )
}

export function Lencana({ children, nada }: { children: ReactNode; nada: 'merah' | 'kuning' | 'biru' }) {
  const kelas = nada === 'merah' ? 'bg-[#FDEBEA] text-merah' : nada === 'biru' ? 'bg-[#E4EEFB] text-biru' : 'bg-[#FFF1D6] text-[#7A4A06]'
  return <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${kelas}`}>{children}</span>
}

/** Satu baris acara berjam: jam di kiri, nama dan tempat di kanan. Yang dibatalkan dicoret dan diberi lencana (tidak disembunyikan). */
export function BarisAcara({ a, tampilkanUnit = true }: { a: Acara; tampilkanUnit?: boolean }) {
  const batal = a.status === 'DIBATALKAN'
  return (
    <li className="flex gap-3 py-2.5">
      <div className="w-[52px] shrink-0 text-[15px] font-extrabold text-navy">
        <span className={batal ? 'line-through opacity-60' : ''}>{jamIndo(a.jamMulai)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-[15px] font-semibold leading-snug text-teks ${batal ? 'line-through opacity-60' : ''}`}>{a.nama}</p>
        {a.pelayan && !batal && <p className="text-[13px] leading-snug text-redup">{a.pelayan}</p>}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-redup">
          <span>s.d. {jamIndo(a.jamSelesai)}</span>
          {a.tempat && <span className="inline-flex items-center gap-1"><Pin className="h-3.5 w-3.5" />{a.tempat}</span>}
          {tampilkanUnit && a.unit && <span>{a.unit.singkatan ?? a.unit.nama}</span>}
          {batal && <Lencana nada="merah">Ditiadakan</Lencana>}
          {a.status === 'TENTATIF' && <Lencana nada="kuning">Tentatif</Lencana>}
          {a.siaran && !batal && <Lencana nada="biru">Siaran langsung</Lencana>}
        </p>
      </div>
    </li>
  )
}
