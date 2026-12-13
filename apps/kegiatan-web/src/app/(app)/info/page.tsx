'use client'

import { EyeOff, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useHalamanInfo, useHapusHalaman, useSimpanHalaman } from '@/hooks/useData'
import { pesanGalat } from '@/lib/api'
import { type HalamanInfo, formDariHalaman, formHalamanBaru } from '@/lib/info'
import { HalamanInfoForm } from '@/components/HalamanInfoForm'
import { PengaturanPortal } from '@/components/PengaturanPortal'
import { Kartu, Lencana, Memuat, Pemberitahuan, Tombol } from '@/components/ui'

const URL_PORTAL = 'https://my.gkjjakarta.org'

export default function HalamanInfoPengelola() {
  const { adalah } = useAuth()
  const q = useHalamanInfo()
  const simpan = useSimpanHalaman()
  const hapus = useHapusHalaman()
  const [mode, setMode] = useState<'daftar' | 'baru' | number>('daftar')
  const [galat, setGalat] = useState<string | null>(null)

  if (!adalah('ADMIN', 'SEKRETARIAT', 'KEPALA_KANTOR')) return <Pemberitahuan nada="kuning">Halaman ini untuk admin, sekretariat, dan kepala kantor.</Pemberitahuan>
  if (q.isLoading) return <Memuat />
  if (q.isError || !q.data) return <Pemberitahuan nada="merah">Tidak dapat memuat halaman info.</Pemberitahuan>
  const daftar = q.data
  const sedangUbah = typeof mode === 'number' ? daftar.find((h) => h.id === mode) : undefined

  async function hapusHalaman(h: HalamanInfo) {
    if (!window.confirm(`Hapus halaman "${h.judul}"? Tidak dapat dikembalikan. Untuk menyembunyikan sementara, cukup hilangkan centang tampil.`)) return
    setGalat(null)
    try { await hapus.mutateAsync(h.id) } catch (e) { setGalat(pesanGalat(e, 'Gagal menghapus.')) }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-marine-900 sm:text-xl">Info portal jemaat</h1>
        <p className="text-sm text-gray-500">Tautan siaran, alamat, dan halaman informasi tetap yang tampil di my.gkjjakarta.org <strong>tanpa login</strong>.</p>
      </div>

      <PengaturanPortal />

      {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
      {mode === 'daftar' && <Tombol onClick={() => setMode('baru')}><Plus size={16} /> Halaman baru</Tombol>}
      {mode === 'baru' && <HalamanInfoForm judul="Halaman baru" baru awal={formHalamanBaru(daftar.length + 1)} batal={() => setMode('daftar')} simpan={async (body) => { await simpan.mutateAsync({ body }); setMode('daftar') }} />}
      {sedangUbah && <HalamanInfoForm key={sedangUbah.id} judul={`Ubah: ${sedangUbah.judul}`} baru={false} awal={formDariHalaman(sedangUbah)} batal={() => setMode('daftar')} simpan={async (body) => { await simpan.mutateAsync({ id: sedangUbah.id, body }); setMode('daftar') }} />}

      <Kartu judul={`Halaman info (${daftar.length})`}>
        {daftar.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada halaman.</p>
        ) : (
          <ul className="divide-y">
            {daftar.map((h) => (
              <li key={h.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{h.judul}</p>
                  <p className="text-xs text-gray-500">/info/{h.slug}</p>
                  <p className="mt-1">{h.terbit ? <Lencana nada="hijau">Tampil di portal</Lencana> : <Lencana nada="kuning"><EyeOff size={12} className="mr-1" />Disembunyikan (draf)</Lencana>}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {h.terbit && <a href={`${URL_PORTAL}/info/${h.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${h.judul} di portal`} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-gray-100"><ExternalLink size={18} /></a>}
                  <Tombol varian="hantu" onClick={() => setMode(h.id)} aria-label={`Ubah ${h.judul}`}><Pencil size={16} /></Tombol>
                  <Tombol varian="hantu" onClick={() => void hapusHalaman(h)} sibuk={hapus.isPending} aria-label={`Hapus ${h.judul}`}><Trash2 size={16} className="text-red-600" /></Tombol>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Kartu>
    </div>
  )
}
