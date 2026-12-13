'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { useSimpanPelayan } from '@/hooks/useData'
import { pesanGalat } from '@/lib/api'
import { kebaktianUntukPelayan, namaHari, perubahanPelayan } from '@/lib/jadwal'
import type { Pelaksanaan } from '@/lib/tipe'
import { Input, Kartu, Pemberitahuan, Tombol } from '@/components/ui'

/** Mengisi pengkhotbah/pelayan firman semua kebaktian rutin pekan yang sedang dibuka dalam satu layar, lalu menyimpannya sekaligus. */
export function PelayanPekan({ daftar }: { daftar: Pelaksanaan[] }) {
  const baris = kebaktianUntukPelayan(daftar)
  const kosong = baris.filter((p) => !p.pelayan).length
  const [buka, setBuka] = useState(kosong > 0)
  const [isian, setIsian] = useState<Record<number, string>>({})
  const [hasil, setHasil] = useState<{ nada: 'hijau' | 'merah'; teks: string } | null>(null)
  const simpan = useSimpanPelayan()
  if (baris.length === 0) return null
  const ubahan = perubahanPelayan(baris, isian)

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setHasil(null)
    try {
      await simpan.mutateAsync(ubahan)
      setIsian({})
      setHasil({ nada: 'hijau', teks: `Tersimpan (${ubahan.length} kebaktian). Tampil di portal jemaat dalam sekitar satu menit.` })
    } catch (er) {
      setHasil({ nada: 'merah', teks: pesanGalat(er) })
    }
  }

  return (
    <Kartu
      judul={<span className="flex flex-wrap items-center gap-2">Pelayan firman pekan ini {kosong > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{kosong} belum diisi</span>}</span>}
      aksi={<button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label={buka ? 'Tutup panel pelayan firman' : 'Buka panel pelayan firman'} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-gray-100">{buka ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>}
    >
      {buka && (
        <form onSubmit={kirim} className="space-y-3">
          <ul className="space-y-2.5">
            {baris.map((p) => (
              <li key={p.id} className="grid items-center gap-1.5 sm:grid-cols-[210px_1fr] sm:gap-3">
                <label htmlFor={`pelayan-${p.id}`} className="text-sm text-gray-800">
                  <span className="font-mono font-semibold tabular-nums">{p.jamMulai}</span> {p.nama}
                  <span className="block text-xs text-gray-500">{namaHari(p.tanggal)}, {Number(p.tanggal.slice(8))}</span>
                </label>
                <Input id={`pelayan-${p.id}`} value={isian[p.id] ?? p.pelayan ?? ''} maxLength={200} placeholder="Mis. Pdt. Nama, S.Th." onChange={(e) => setIsian({ ...isian, [p.id]: e.target.value })} />
              </li>
            ))}
          </ul>
          {hasil && <Pemberitahuan nada={hasil.nada}>{hasil.teks}</Pemberitahuan>}
          <Tombol type="submit" sibuk={simpan.isPending} disabled={ubahan.length === 0}>{ubahan.length === 0 ? 'Simpan' : `Simpan ${ubahan.length} perubahan`}</Tombol>
        </form>
      )}
    </Kartu>
  )
}
