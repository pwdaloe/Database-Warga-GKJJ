'use client'

import { Pencil, Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { useRuangan, useSimpanRuangan } from '@/hooks/useData'
import { FORM_KOSONG, dariRuangan } from '@/lib/ruangan'
import type { Ruangan } from '@/lib/tipe'
import { Kartu, Lencana, Memuat, Pemberitahuan, Tombol } from '@/components/ui'
import { RuanganForm } from '@/components/RuanganForm'
import { NavKalender } from '@/components/NavKalender'

const angka = new Intl.NumberFormat('id-ID')

function Baris({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{children}</dd>
    </div>
  )
}

function KartuRuangan({ r, bolehKelola, ubah }: { r: Ruangan; bolehKelola: boolean; ubah: () => void }) {
  const konf = r.konfigurasi ?? []
  const kosong = r.luasM2 === null && r.kapasitas === null && r.fasilitas.length === 0 && konf.length === 0
  return (
    <Kartu
      judul={<span className="flex flex-wrap items-center gap-2">{r.nama}{r.kode && <Lencana>{r.kode}</Lencana>}{!r.aktif && <Lencana nada="kuning">Nonaktif</Lencana>}</span>}
      aksi={bolehKelola ? <Tombol varian="sekunder" onClick={ubah} aria-label={`Ubah ${r.nama}`}><Pencil size={16} /> Ubah</Tombol> : undefined}
      className={r.aktif ? '' : 'opacity-75'}
    >
      {r.lokasi && <p className="mb-2 text-sm text-gray-500">{r.lokasi}</p>}
      {r.deskripsi && <p className="mb-3 whitespace-pre-line text-sm text-gray-700">{r.deskripsi}</p>}
      {kosong ? (
        <p className="text-sm italic text-gray-400">Luas, kapasitas, fasilitas, dan konfigurasi belum diisi.{bolehKelola && ' Ketuk Ubah untuk melengkapi.'}</p>
      ) : (
        <dl className="grid gap-3 sm:grid-cols-2">
          {r.luasM2 !== null && <Baris label="Luas">{angka.format(r.luasM2)} m²</Baris>}
          {r.kapasitas !== null && <Baris label="Kapasitas maksimum">{angka.format(r.kapasitas)} orang</Baris>}
          {r.fasilitas.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="mb-1 text-xs text-gray-500">Fasilitas</dt>
              <dd className="flex flex-wrap gap-1.5">{r.fasilitas.map((f) => <Lencana key={f} nada="biru">{f}</Lencana>)}</dd>
            </div>
          )}
          {konf.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="mb-1 text-xs text-gray-500">Konfigurasi ruangan</dt>
              <dd>
                <ul className="divide-y rounded-lg border">
                  {konf.map((k) => (
                    <li key={k.nama} className="flex items-start justify-between gap-3 px-3 py-2 text-sm">
                      <span><span className="font-medium">{k.nama}</span>{k.keterangan && <span className="block text-xs text-gray-500">{k.keterangan}</span>}</span>
                      {k.kapasitas !== null && <span className="flex shrink-0 items-center gap-1 text-gray-700"><Users size={14} />{angka.format(k.kapasitas)}</span>}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>
      )}
      {r.catatan && <p className="mt-3 whitespace-pre-line rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{r.catatan}</p>}
    </Kartu>
  )
}

export default function HalamanRuangan() {
  const q = useRuangan()
  const simpan = useSimpanRuangan()
  const [mode, setMode] = useState<'daftar' | 'baru' | number>('daftar')

  if (q.isLoading) return <Memuat />
  if (q.isError || !q.data) return <Pemberitahuan nada="merah">Tidak dapat memuat daftar ruangan.</Pemberitahuan>
  const { daftar, bolehKelola } = q.data
  const sedangUbah = typeof mode === 'number' ? daftar.find((r) => r.id === mode) : undefined

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-marine-900 sm:text-xl">Ruangan</h1>
          <p className="text-sm text-gray-500">Master ruangan gereja. {bolehKelola ? 'Dapat dilengkapi oleh sekretariat dan kepala kantor.' : 'Dikelola oleh sekretariat dan kepala kantor.'}</p>
        </div>
        <NavKalender aktif="ruangan" />
      </div>
      {bolehKelola && mode === 'daftar' && <Tombol onClick={() => setMode('baru')}><Plus size={16} /> Tambah ruangan</Tombol>}

      {mode === 'baru' && (
        <RuanganForm judul="Ruangan baru" awal={FORM_KOSONG} urutan={daftar.length} batal={() => setMode('daftar')} simpan={async (body) => { await simpan.mutateAsync({ body }); setMode('daftar') }} />
      )}
      {sedangUbah && (
        <RuanganForm key={sedangUbah.id} judul={`Ubah ${sedangUbah.nama}`} awal={dariRuangan(sedangUbah)} urutan={sedangUbah.urutan} batal={() => setMode('daftar')} simpan={async (body) => { await simpan.mutateAsync({ id: sedangUbah.id, body }); setMode('daftar') }} />
      )}

      {daftar.length === 0 ? (
        <Pemberitahuan>Belum ada ruangan.</Pemberitahuan>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {daftar.filter((r) => r.id !== mode).map((r) => <KartuRuangan key={r.id} r={r} bolehKelola={bolehKelola} ubah={() => setMode(r.id)} />)}
        </div>
      )}
    </div>
  )
}
