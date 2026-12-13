'use client'

import { useState } from 'react'
import { usePengaturanPortal, useSimpanPortal } from '@/hooks/useData'
import { pesanGalat } from '@/lib/api'
import { type PengaturanPortal as Pengaturan, urlHttpsValid } from '@/lib/info'
import { Bidang, Input, Kartu, Memuat, Pemberitahuan, Tombol } from './ui'

function Isian({ awal }: { awal: Pengaturan }) {
  const simpan = useSimpanPortal()
  const [siaran, setSiaran] = useState(awal.siaranUrl ?? '')
  const [alamat, setAlamat] = useState(awal.alamat ?? '')
  const [maps, setMaps] = useState(awal.mapsUrl ?? '')
  const [hasil, setHasil] = useState<{ nada: 'hijau' | 'merah'; teks: string } | null>(null)
  const salahSiaran = !urlHttpsValid(siaran)
  const salahMaps = !urlHttpsValid(maps)

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setHasil(null)
    try {
      await simpan.mutateAsync({ siaranUrl: siaran.trim() || null, alamat: alamat.trim() || null, mapsUrl: maps.trim() || null })
      setHasil({ nada: 'hijau', teks: 'Tersimpan. Perubahan tampil di portal jemaat dalam sekitar satu menit.' })
    } catch (er) {
      setHasil({ nada: 'merah', teks: pesanGalat(er) })
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <Bidang label="Tautan siaran ibadah" petunjuk="Tautan https kanal atau siaran langsung (mis. YouTube). Bila kosong, tombol siaran tidak tampil di portal." galat={salahSiaran ? 'Harus berupa tautan https, mis. https://www.youtube.com/@namakanal/live' : undefined}>
        <Input inputMode="url" value={siaran} onChange={(e) => setSiaran(e.target.value)} placeholder="https://www.youtube.com/@…/live" />
      </Bidang>
      <Bidang label="Alamat gereja" petunjuk="Tampil di beranda portal.">
        <Input maxLength={300} value={alamat} onChange={(e) => setAlamat(e.target.value)} />
      </Bidang>
      <Bidang label="Tautan Google Maps" petunjuk="Tautan https dari Maps (Bagikan → Salin link)." galat={salahMaps ? 'Harus berupa tautan https.' : undefined}>
        <Input inputMode="url" value={maps} onChange={(e) => setMaps(e.target.value)} placeholder="https://maps.app.goo.gl/…" />
      </Bidang>
      {hasil && <Pemberitahuan nada={hasil.nada}>{hasil.teks}</Pemberitahuan>}
      <Tombol type="submit" sibuk={simpan.isPending} disabled={salahSiaran || salahMaps}>Simpan</Tombol>
    </form>
  )
}

/** Tautan siaran, alamat, dan Maps yang tampil di portal jemaat. */
export function PengaturanPortal() {
  const q = usePengaturanPortal()
  return (
    <Kartu judul="Siaran dan lokasi di portal jemaat">
      {q.isLoading ? <Memuat /> : q.isError || !q.data ? <Pemberitahuan nada="merah">Tidak dapat memuat pengaturan.</Pemberitahuan> : <Isian awal={q.data} />}
    </Kartu>
  )
}
