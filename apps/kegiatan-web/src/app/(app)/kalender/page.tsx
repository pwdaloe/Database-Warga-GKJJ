'use client'

import clsx from 'clsx'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHapusPenanda, useKalender, useReferensiKalender, useSimpanPenanda } from '@/hooks/useData'
import { pesanGalat } from '@/lib/api'
import { NAMA_BULAN, NAMA_HARI_SINGKAT, geserBulan, hariIniWib, kisiBulan, padaHari, perluTepi, rentangKisi, rentangTeks, tanggalPanjang } from '@/lib/kalender'
import type { PenandaKalender } from '@/lib/tipe'
import { Kartu, Lencana, Memuat, Pemberitahuan, Tombol } from '@/components/ui'
import { NavKalender } from '@/components/NavKalender'
import { PenandaForm, formDariPenanda, formPenandaBaru } from '@/components/PenandaForm'

function Titik({ p }: { p: PenandaKalender }) {
  const hex = p.warna?.hex
  return <span aria-hidden className={clsx('inline-block h-2 w-2 shrink-0 rounded-full', !hex && 'bg-gray-300', hex && perluTepi(hex) && 'border border-gray-400')} style={hex ? { backgroundColor: hex } : undefined} />
}

export default function HalamanKalender() {
  const hariIni = hariIniWib()
  const [ym, setYm] = useState({ tahun: Number(hariIni.slice(0, 4)), bulan: Number(hariIni.slice(5, 7)) })
  const [pilih, setPilih] = useState(hariIni)
  const [mode, setMode] = useState<'lihat' | 'baru' | number>('lihat')
  const [sembunyi, setSembunyi] = useState<Set<string>>(new Set())
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<number | null>(null)
  const [pesan, setPesan] = useState('')

  const kisi = useMemo(() => kisiBulan(ym.tahun, ym.bulan), [ym])
  const { dari, sampai } = rentangKisi(kisi)
  const q = useKalender(dari, sampai)
  const ref = useReferensiKalender()
  const simpan = useSimpanPenanda()
  const hapus = useHapusPenanda()

  const semua = q.data?.penanda ?? []
  const tampil = semua.filter((p) => !sembunyi.has(p.kategori.kode))
  const bolehKelola = q.data?.bolehKelola ?? false
  const tema = (q.data?.tema ?? []).filter((t) => t.tahun === ym.tahun && t.bulan === ym.bulan)
  const hariPilih = tampil.filter((p) => padaHari(p, pilih))
  const sedangUbah = typeof mode === 'number' ? semua.find((p) => p.id === mode) : undefined

  const pindah = (n: number) => {
    const b = geserBulan(ym.tahun, ym.bulan, n)
    setYm(b)
    setPilih(`${b.tahun}-${String(b.bulan).padStart(2, '0')}-01`)
    setMode('lihat')
  }
  const keHariIni = () => { setYm({ tahun: Number(hariIni.slice(0, 4)), bulan: Number(hariIni.slice(5, 7)) }); setPilih(hariIni); setMode('lihat') }

  if (q.isLoading || ref.isLoading) return <Memuat />
  if (q.isError || ref.isError || !q.data || !ref.data) return <Pemberitahuan nada="merah">Tidak dapat memuat kalender.</Pemberitahuan>
  const r = ref.data

  async function hapusPenanda(id: number) {
    try { await hapus.mutateAsync(id); setKonfirmasiHapus(null); setPesan('') } catch (e) { setPesan(pesanGalat(e)) }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-marine-900 sm:text-xl">Kalender kegiatan</h1>
          <p className="text-sm text-gray-500">Tahun gerejawi, kegiatan PGI dan Sinode, serta agenda GKJ Jakarta.</p>
        </div>
        <NavKalender aktif="kalender" />
      </div>

      <Kartu>
        <div className="mb-3 flex items-center justify-between gap-2">
          <Tombol varian="sekunder" onClick={() => pindah(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={18} /></Tombol>
          <div className="text-center">
            <p className="text-base font-semibold text-marine-900 sm:text-lg">{NAMA_BULAN[ym.bulan - 1]} {ym.tahun}</p>
            <button type="button" onClick={keHariIni} className="min-h-[32px] px-3 text-xs text-marine-700 underline-offset-2 hover:underline">Ke hari ini</button>
          </div>
          <Tombol varian="sekunder" onClick={() => pindah(1)} aria-label="Bulan berikutnya"><ChevronRight size={18} /></Tombol>
        </div>

        {tema.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {tema.map((t) => <Lencana key={t.id} nada="hijau">{t.nama}{t.tanggalBelumPasti ? ' (tanggal belum ditentukan)' : ''}</Lencana>)}
          </div>
        )}

        <div className="mb-3 flex flex-wrap gap-1.5" aria-label="Saring kategori">
          {r.kategori.map((k) => {
            const mati = sembunyi.has(k.kode)
            return <button key={k.id} type="button" aria-pressed={!mati} onClick={() => setSembunyi((s) => { const n = new Set(s); if (mati) n.delete(k.kode); else n.add(k.kode); return n })} className={clsx('min-h-[36px] rounded-full border px-3 text-xs', mati ? 'bg-white text-gray-400 line-through' : 'border-marine-300 bg-marine-50 text-marine-800')}>{k.label}</button>
          })}
        </div>

        <div role="grid" aria-label={`Kalender ${NAMA_BULAN[ym.bulan - 1]} ${ym.tahun}`} className="overflow-hidden rounded-lg border">
          <div role="row" className="grid grid-cols-7 border-b bg-gray-50 text-center text-xs font-medium text-gray-500">
            {NAMA_HARI_SINGKAT.map((h, i) => <div key={h} role="columnheader" className={clsx('py-1.5', i === 0 && 'text-red-600')}>{h}</div>)}
          </div>
          {kisi.map((pekan) => (
            <div role="row" key={pekan[0]!.iso} className="grid grid-cols-7">
              {pekan.map((s) => {
                const ada = tampil.filter((p) => padaHari(p, s.iso))
                const aktif = s.iso === pilih
                return (
                  <button
                    key={s.iso} type="button" role="gridcell" aria-selected={aktif} aria-label={`${tanggalPanjang(s.iso)}${ada.length ? `, ${ada.length} penanda` : ''}`}
                    onClick={() => { setPilih(s.iso); setMode('lihat') }}
                    className={clsx('flex min-h-[52px] flex-col items-start gap-1 border-b border-r p-1 text-left sm:min-h-[84px] sm:p-1.5', !s.diBulanIni && 'bg-gray-50 text-gray-400', aktif && 'ring-2 ring-inset ring-marine-600')}
                  >
                    <span className={clsx('flex h-6 w-6 items-center justify-center rounded-full text-xs', s.iso === hariIni && 'bg-marine-700 font-semibold text-white', s.iso !== hariIni && s.hari === 0 && s.diBulanIni && 'font-semibold text-red-600')}>{s.tanggal}</span>
                    <span className="flex flex-wrap gap-0.5 sm:hidden">{ada.slice(0, 4).map((p) => <Titik key={p.id} p={p} />)}</span>
                    <span className="hidden w-full space-y-0.5 sm:block">
                      {ada.slice(0, 2).map((p) => <span key={p.id} className="flex items-center gap-1 truncate text-[11px] leading-tight text-gray-700"><Titik p={p} /><span className="truncate">{p.nama}</span></span>)}
                      {ada.length > 2 && <span className="block text-[11px] text-gray-500">+{ada.length - 2} lagi</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600" aria-label="Warna liturgi">
          {r.warna.map((w) => <li key={w.id} className="flex items-center gap-1.5"><span aria-hidden className={clsx('inline-block h-2.5 w-2.5 rounded-full', perluTepi(w.hex) && 'border border-gray-400')} style={{ backgroundColor: w.hex }} />{w.label}</li>)}
        </ul>
      </Kartu>

      {mode === 'baru' && (
        <PenandaForm judul="Penanda baru" awal={formPenandaBaru(pilih, r)} ref={r} batal={() => setMode('lihat')} simpan={async (body) => { await simpan.mutateAsync({ body }); setMode('lihat') }} />
      )}
      {sedangUbah && (
        <PenandaForm key={sedangUbah.id} judul={`Ubah ${sedangUbah.nama}`} awal={formDariPenanda(sedangUbah)} ref={r} batal={() => setMode('lihat')} simpan={async (body) => { await simpan.mutateAsync({ id: sedangUbah.id, body }); setMode('lihat') }} />
      )}

      <Kartu judul={tanggalPanjang(pilih)} aksi={bolehKelola && mode === 'lihat' ? <Tombol varian="sekunder" onClick={() => setMode('baru')}><Plus size={16} /> Tambah</Tombol> : undefined}>
        {pesan && <div className="mb-3"><Pemberitahuan nada="merah">{pesan}</Pemberitahuan></div>}
        {hariPilih.length === 0 ? (
          <p className="text-sm text-gray-500">Tidak ada penanda pada tanggal ini.</p>
        ) : (
          <ul className="divide-y">
            {hariPilih.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 space-y-1">
                  <p className="flex items-center gap-2 font-medium text-gray-900"><Titik p={p} />{p.nama}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Lencana nada="biru">{p.kategori.label}</Lencana>
                    <Lencana>{p.subkategori.label}</Lencana>
                    {p.warna && <Lencana>{p.warna.label}</Lencana>}
                    {p.statusTanggal === 'TENTATIF' && <Lencana nada="kuning">Tanggal tentatif</Lencana>}
                  </div>
                  {p.mulai !== p.selesai && <p className="text-xs text-gray-500">{rentangTeks(p)}</p>}
                  {p.keterangan && <p className="whitespace-pre-line text-sm text-gray-600">{p.keterangan}</p>}
                </div>
                {bolehKelola && (
                  <div className="flex shrink-0 gap-1">
                    <button type="button" aria-label={`Ubah ${p.nama}`} onClick={() => setMode(p.id)} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-marine-700 hover:bg-marine-50"><Pencil size={18} /></button>
                    {konfirmasiHapus === p.id ? (
                      <Tombol varian="bahaya" onClick={() => hapusPenanda(p.id)} sibuk={hapus.isPending}>Yakin hapus?</Tombol>
                    ) : (
                      <button type="button" aria-label={`Hapus ${p.nama}`} onClick={() => setKonfirmasiHapus(p.id)} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Kartu>
    </div>
  )
}
