'use client'

import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useBuatJadwal, useJadwalRutin, useMaster, useRuangan, useSimpanRutin } from '@/hooks/useData'
import { pesanGalat } from '@/lib/api'
import { JENIS_LABEL, NAMA_HARI, formDariRutin, formRutinBaru } from '@/lib/jadwal'
import type { HasilBuatJadwal } from '@/lib/tipe'
import { Bidang, Input, Kartu, Lencana, Memuat, Pemberitahuan, Tombol } from '@/components/ui'
import { RutinForm } from '@/components/RutinForm'

export function RutinView() {
  const q = useJadwalRutin()
  const ruang = useRuangan()
  const master = useMaster()
  const simpan = useSimpanRutin()
  const buat = useBuatJadwal()
  const [form, setForm] = useState<'tutup' | 'baru' | number>('tutup')
  const [tahun, setTahun] = useState('2027')
  const [hasil, setHasil] = useState<HasilBuatJadwal | null>(null)
  const [galat, setGalat] = useState('')

  if (q.isLoading || ruang.isLoading) return <Memuat />
  if (q.isError || ruang.isError || !q.data || !ruang.data) return <Pemberitahuan nada="merah">Tidak dapat memuat jadwal rutin.</Pemberitahuan>
  const { daftar, bolehKelola } = q.data
  const ruangan = ruang.data.daftar
  const unit = (master.data?.unit ?? []).filter((u) => u.aktif)
  const sedangUbah = typeof form === 'number' ? daftar.find((j) => j.id === form) : undefined
  const tahunSah = /^\d{4}$/.test(tahun) && Number(tahun) >= 2000 && Number(tahun) <= 2100

  async function buatJadwal() {
    setGalat(''); setHasil(null)
    try { setHasil(await buat.mutateAsync({ dari: `${tahun}-01-01`, sampai: `${tahun}-12-31` })) } catch (e) { setGalat(pesanGalat(e)) }
  }

  return (
    <div className="space-y-4">
      {bolehKelola && (
        <Kartu judul="Susun kebaktian per tanggal">
          <p className="mb-3 text-sm text-gray-600">Membuat satu kebaktian untuk setiap tanggal sesuai jadwal rutin aktif. <strong>Aman diulang</strong>: yang sudah ada (termasuk yang dibatalkan atau diubah) tidak disentuh, dan yang bentrok dilewati serta dilaporkan.</p>
          <div className="flex flex-wrap items-end gap-3">
            <Bidang label="Tahun" className="w-28"><Input inputMode="numeric" value={tahun} onChange={(e) => setTahun(e.target.value)} maxLength={4} /></Bidang>
            <Tombol onClick={buatJadwal} sibuk={buat.isPending} disabled={!tahunSah}>Buat jadwal {tahunSah ? tahun : ''}</Tombol>
          </div>
          {galat && <div className="mt-3"><Pemberitahuan nada="merah">{galat}</Pemberitahuan></div>}
          {hasil && (
            <div className="mt-3 space-y-2">
              <Pemberitahuan nada={hasil.dilewati.length ? 'kuning' : 'hijau'} judul={`${hasil.dibuat} kebaktian dibuat, ${hasil.sudahAda} sudah ada, ${hasil.dilewati.length} dilewati`}>
                {hasil.dilewati.length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-5">{hasil.dilewati.slice(0, 20).map((d, i) => <li key={i}>{d.tanggal} · {d.nama}: {d.alasan}</li>)}{hasil.dilewati.length > 20 && <li>…dan {hasil.dilewati.length - 20} lainnya</li>}</ul>}
              </Pemberitahuan>
            </div>
          )}
        </Kartu>
      )}

      {form === 'baru' && <RutinForm judul="Jadwal rutin baru" awal={formRutinBaru('2027-01-01')} urutan={daftar.length} ruangan={ruangan} unit={unit} batal={() => setForm('tutup')} simpan={async (body) => { await simpan.mutateAsync({ body }); setForm('tutup') }} />}
      {sedangUbah && <RutinForm key={sedangUbah.id} judul={`Ubah ${sedangUbah.nama}`} awal={formDariRutin(sedangUbah)} urutan={sedangUbah.urutan} ruangan={ruangan} unit={unit} batal={() => setForm('tutup')} simpan={async (body) => { await simpan.mutateAsync({ id: sedangUbah.id, body }); setForm('tutup') }} />}

      <Kartu judul="Jadwal rutin" aksi={bolehKelola && form === 'tutup' ? <Tombol varian="sekunder" onClick={() => setForm('baru')}><Plus size={16} /> Tambah</Tombol> : undefined}>
        {daftar.length === 0 ? <p className="text-sm text-gray-500">Belum ada jadwal rutin.</p> : (
          <ul className="divide-y">
            {daftar.map((j) => (
              <li key={j.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm"><span className="font-mono font-semibold tabular-nums text-marine-900">{j.jamMulai}–{j.jamSelesai}</span> <span className="font-medium text-gray-900">{j.nama}</span></p>
                  <div className="flex flex-wrap gap-1.5">
                    <Lencana nada="biru">{NAMA_HARI[j.hari]}</Lencana>
                    <Lencana>{j.ruangan.nama}</Lencana>
                    {j.unit && <Lencana>{j.unit.singkatan ?? j.unit.nama}</Lencana>}
                    <Lencana>{JENIS_LABEL[j.jenis]}</Lencana>
                    {!j.aktif && <Lencana nada="kuning">Nonaktif</Lencana>}
                    {!j.ruangan.aktif && <Lencana nada="merah">Ruangan nonaktif</Lencana>}
                  </div>
                  <p className="text-xs text-gray-500">Berlaku {j.berlakuDari}{j.berlakuSampai ? ` sampai ${j.berlakuSampai}` : ' seterusnya'}</p>
                </div>
                {bolehKelola && <button type="button" aria-label={`Ubah ${j.nama}`} onClick={() => setForm(j.id)} className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-marine-700 hover:bg-marine-50"><Pencil size={18} /></button>}
              </li>
            ))}
          </ul>
        )}
      </Kartu>
    </div>
  )
}
