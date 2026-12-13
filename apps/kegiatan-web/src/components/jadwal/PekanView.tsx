'use client'

import clsx from 'clsx'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useHapusPelaksanaan, useJadwal, useKalender, useMaster, useRuangan, useSimpanPelaksanaan } from '@/hooks/useData'
import { PelayanPekan } from '@/components/jadwal/PelayanPekan'
import { pesanGalat } from '@/lib/api'
import { awalPekan, formDariPelaksanaan, formPelaksanaanBaru, geserPekan, hariPekan, labelPekan, namaHari, tempatTeks } from '@/lib/jadwal'
import { hariIniWib, padaHari, perluTepi } from '@/lib/kalender'
import type { Pelaksanaan, PenandaKalender } from '@/lib/tipe'
import { Kartu, Lencana, Memuat, Pemberitahuan, Tombol } from '@/components/ui'
import { PelaksanaanForm } from '@/components/PelaksanaanForm'

function Titik({ p }: { p: PenandaKalender }) {
  const hex = p.warna?.hex
  return <span aria-hidden className={clsx('inline-block h-2 w-2 shrink-0 rounded-full', !hex && 'bg-gray-300', hex && perluTepi(hex) && 'border border-gray-400')} style={hex ? { backgroundColor: hex } : undefined} />
}

function Baris({ p, kelola, ubah, hapus, konfirmasi, setKonfirmasi, sibuk, pulih }: { p: Pelaksanaan; kelola: boolean; ubah: () => void; hapus: () => void; konfirmasi: boolean; setKonfirmasi: (v: boolean) => void; sibuk: boolean; pulih: () => void }) {
  const batal = p.status === 'DIBATALKAN'
  return (
    <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
      <div className={clsx('min-w-0', batal && 'opacity-60')}>
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-mono font-semibold tabular-nums text-marine-900">{p.jamMulai}–{p.jamSelesai}</span>
          <span className={clsx('font-medium text-gray-900', batal && 'line-through')}>{p.nama}</span>
        </p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <Lencana nada="biru">{tempatTeks(p)}</Lencana>
          {p.unit && <Lencana>{p.unit.singkatan ?? p.unit.nama}</Lencana>}
          {p.status === 'TENTATIF' && <Lencana nada="kuning">Tentatif</Lencana>}
          {p.siaran && !batal && <Lencana nada="biru">Siaran langsung</Lencana>}
          {batal && <Lencana nada="merah">Dibatalkan</Lencana>}
        </div>
        {p.pelayan && <p className="mt-0.5 text-xs text-gray-700">{p.pelayan}</p>}
        {p.keterangan && <p className="mt-1 whitespace-pre-line text-xs text-gray-600">{p.keterangan}</p>}
      </div>
      {kelola && (
        <div className="flex shrink-0 items-center gap-1">
          {batal && <Tombol varian="hantu" onClick={pulih} sibuk={sibuk}>Pulihkan</Tombol>}
          <button type="button" aria-label={`Ubah ${p.nama}`} onClick={ubah} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-marine-700 hover:bg-marine-50"><Pencil size={18} /></button>
          {p.jadwalRutinId === null && (konfirmasi
            ? <Tombol varian="bahaya" onClick={hapus} sibuk={sibuk}>Yakin hapus?</Tombol>
            : <button type="button" aria-label={`Hapus ${p.nama}`} onClick={() => setKonfirmasi(true)} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>)}
        </div>
      )}
    </li>
  )
}

export function PekanView() {
  const hariIni = hariIniWib()
  const [awal, setAwal] = useState(awalPekan(hariIni))
  const [mode, setMode] = useState<'hari' | 'ruang'>('hari')
  const [form, setForm] = useState<'tutup' | 'baru' | number>('tutup')
  const [hapusId, setHapusId] = useState<number | null>(null)
  const [pesan, setPesan] = useState('')
  const hari = hariPekan(awal)
  const dari = hari[0]!
  const sampai = hari[6]!

  const q = useJadwal(dari, sampai)
  const kal = useKalender(dari, sampai)
  const ruang = useRuangan()
  const master = useMaster()
  const simpan = useSimpanPelaksanaan()
  const hapus = useHapusPelaksanaan()

  if (q.isLoading || ruang.isLoading) return <Memuat />
  if (q.isError || ruang.isError || !q.data || !ruang.data) return <Pemberitahuan nada="merah">Tidak dapat memuat jadwal.</Pemberitahuan>
  const kelola = q.data.bolehKelola
  const daftar = q.data.daftar
  const ruangan = ruang.data.daftar
  const unit = (master.data?.unit ?? []).filter((u) => u.aktif)
  const penanda = kal.data?.penanda ?? []
  const sedangUbah = typeof form === 'number' ? daftar.find((p) => p.id === form) : undefined
  const pindah = (n: number) => { setAwal(geserPekan(awal, n)); setForm('tutup') }

  async function aturStatus(p: Pelaksanaan, status: Pelaksanaan['status']) {
    try {
      await simpan.mutateAsync({ id: p.id, body: { nama: p.nama, tanggal: p.tanggal, jamMulai: p.jamMulai, jamSelesai: p.jamSelesai, ruanganId: p.ruangan?.id ?? null, tempatLain: p.tempatLain, unitId: p.unit?.id ?? null, status, keterangan: p.keterangan ?? '' } })
      setPesan('')
    } catch (e) { setPesan(pesanGalat(e)) }
  }
  async function hapusKegiatan(id: number) {
    try { await hapus.mutateAsync(id); setHapusId(null); setPesan('') } catch (e) { setPesan(pesanGalat(e)) }
  }
  const baris = (p: Pelaksanaan) => (
    <Baris key={p.id} p={p} kelola={kelola} ubah={() => setForm(p.id)} hapus={() => hapusKegiatan(p.id)} konfirmasi={hapusId === p.id} setKonfirmasi={(v) => setHapusId(v ? p.id : null)} sibuk={simpan.isPending || hapus.isPending} pulih={() => aturStatus(p, 'TERKONFIRMASI')} />
  )

  const ruangTampil = [...ruangan.filter((r) => r.aktif), ...ruangan.filter((r) => !r.aktif && daftar.some((p) => p.ruangan?.id === r.id))]
  const luarGereja = daftar.filter((p) => !p.ruangan)

  return (
    <div className="space-y-4">
      <Kartu>
        <div className="flex items-center justify-between gap-2">
          <Tombol varian="sekunder" onClick={() => pindah(-1)} aria-label="Pekan sebelumnya"><ChevronLeft size={18} /></Tombol>
          <div className="text-center">
            <p className="text-sm font-semibold text-marine-900 sm:text-base">{labelPekan(awal)}</p>
            <button type="button" onClick={() => { setAwal(awalPekan(hariIni)); setForm('tutup') }} className="min-h-[32px] px-3 text-xs text-marine-700 underline-offset-2 hover:underline">Ke pekan ini</button>
          </div>
          <Tombol varian="sekunder" onClick={() => pindah(1)} aria-label="Pekan berikutnya"><ChevronRight size={18} /></Tombol>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div role="tablist" className="hidden gap-1 rounded-lg bg-gray-100 p-1 md:flex">
            {([['hari', 'Per hari'], ['ruang', 'Per ruang']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={clsx('min-h-[36px] rounded-md px-3 text-sm', mode === k ? 'bg-white font-medium shadow-sm' : 'text-gray-600')}>{l}</button>)}
          </div>
          {kelola && form === 'tutup' && <Tombol onClick={() => setForm('baru')}><Plus size={16} /> Tambah kegiatan</Tombol>}
        </div>
      </Kartu>

      {form === 'baru' && <PelaksanaanForm judul="Kegiatan baru" awal={formPelaksanaanBaru(hariIni >= dari && hariIni <= sampai ? hariIni : dari)} ruangan={ruangan} unit={unit} batal={() => setForm('tutup')} simpan={async (body) => { await simpan.mutateAsync({ body }); setForm('tutup') }} />}
      {sedangUbah && <PelaksanaanForm key={sedangUbah.id} judul={`Ubah ${sedangUbah.nama}`} awal={formDariPelaksanaan(sedangUbah)} ruangan={ruangan} unit={unit} batal={() => setForm('tutup')} simpan={async (body) => { await simpan.mutateAsync({ id: sedangUbah.id, body }); setForm('tutup') }} />}
      {pesan && <Pemberitahuan nada="merah">{pesan}</Pemberitahuan>}
      {kelola && form === 'tutup' && <PelayanPekan key={`${dari}-${daftar.map((p) => `${p.id}:${p.pelayan ?? ''}`).join('|')}`} daftar={daftar} />}

      <div className={clsx(mode === 'ruang' ? 'md:hidden' : '', 'space-y-3')}>
        {hari.map((h) => {
          const pada = daftar.filter((p) => p.tanggal === h)
          const tanda = penanda.filter((p) => padaHari(p, h))
          return (
            <Kartu key={h} className={h === hariIni ? 'ring-2 ring-marine-600' : ''} judul={<span className={clsx(new Date(`${h}T00:00:00Z`).getUTCDay() === 0 && 'text-red-700')}>{namaHari(h)}, {Number(h.slice(8))} {h === hariIni && <Lencana nada="biru">Hari ini</Lencana>}</span>}>
              {tanda.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{tanda.map((p) => <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-0.5 text-xs text-gray-700 ring-1 ring-gray-200"><Titik p={p} />{p.nama}</span>)}</div>}
              {pada.length === 0 ? <p className="text-sm text-gray-400">Tidak ada kegiatan berjam.</p> : <ul className="divide-y">{pada.map(baris)}</ul>}
            </Kartu>
          )
        })}
      </div>

      {mode === 'ruang' && (
        <div className="hidden overflow-x-auto rounded-xl border bg-white md:block">
          <table className="w-full min-w-[900px] table-fixed border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50">
                <th className="w-36 border-b border-r p-2 text-left font-medium text-gray-500">Ruangan</th>
                {hari.map((h) => <th key={h} className={clsx('border-b border-r p-2 text-left font-medium', new Date(`${h}T00:00:00Z`).getUTCDay() === 0 ? 'text-red-700' : 'text-gray-600', h === hariIni && 'bg-marine-50')}>{namaHari(h)} {Number(h.slice(8))}</th>)}
              </tr>
              <tr>
                <td className="border-b border-r bg-gray-50 p-2 text-gray-500">Penanda</td>
                {hari.map((h) => <td key={h} className="border-b border-r p-1.5 align-top">{penanda.filter((p) => padaHari(p, h)).map((p) => <span key={p.id} className="mb-0.5 flex items-center gap-1 text-[11px] leading-tight text-gray-700"><Titik p={p} /><span>{p.nama}</span></span>)}</td>)}
              </tr>
            </thead>
            <tbody>
              {ruangTampil.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="border-b border-r bg-gray-50 p-2 text-left font-medium text-gray-700">{r.nama}</th>
                  {hari.map((h) => (
                    <td key={h} className="border-b border-r p-1.5 align-top">
                      {daftar.filter((p) => p.ruangan?.id === r.id && p.tanggal === h).map((p) => (
                        <button key={p.id} type="button" disabled={!kelola} onClick={() => setForm(p.id)} className={clsx('mb-1 block w-full rounded border px-1.5 py-1 text-left', p.status === 'DIBATALKAN' ? 'border-gray-200 bg-gray-50 text-gray-400 line-through' : p.status === 'TENTATIF' ? 'border-amber-300 bg-amber-50' : 'border-marine-200 bg-marine-50', kelola && 'hover:ring-1 hover:ring-marine-500')}>
                          <span className="font-mono font-semibold tabular-nums">{p.jamMulai}–{p.jamSelesai}</span> {p.nama}
                        </button>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
              {luarGereja.length > 0 && (
                <tr>
                  <th scope="row" className="border-b border-r bg-gray-50 p-2 text-left font-medium text-gray-700">Di luar gereja</th>
                  {hari.map((h) => <td key={h} className="border-b border-r p-1.5 align-top">{luarGereja.filter((p) => p.tanggal === h).map((p) => <span key={p.id} className="mb-1 block rounded border border-gray-200 px-1.5 py-1"><span className="font-mono font-semibold tabular-nums">{p.jamMulai}–{p.jamSelesai}</span> {p.nama}<span className="block text-gray-500">{p.tempatLain}</span></span>)}</td>)}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
