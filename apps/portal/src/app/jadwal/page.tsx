import type { Metadata } from 'next'
import Link from 'next/link'
import { BarisAcara, ChipPenanda, Gagal, Kartu, Kosong } from '@/components/Komponen'
import { kelompokkanPerHari, saringanValid, type Saringan } from '@/lib/agenda'
import { ambilJadwal, ambilKalender } from '@/lib/data'
import { bagian, HARI_SINGKAT, hariIniWib, hariKe, labelHari, tambahHari } from '@/lib/tanggal'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Jadwal' }

const RENTANG_HARI = 30
const HARI_STRIP = 14
const CHIP: Array<{ nilai: Saringan; label: string }> = [{ nilai: 'semua', label: 'Semua' }, { nilai: 'ibadah', label: 'Ibadah' }, { nilai: 'kegiatan', label: 'Kegiatan' }]

export default async function Jadwal({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const f = saringanValid((await searchParams).f)
  const hariIni = hariIniWib()
  const sampai = tambahHari(hariIni, RENTANG_HARI)
  const [jadwal, kalender] = await Promise.all([ambilJadwal(hariIni, sampai), ambilKalender(hariIni, sampai)])

  if (!jadwal) return <Gagal />
  const hari = kelompokkanPerHari(jadwal, kalender?.penanda ?? [], hariIni, sampai, f)
  const adaAgenda = new Set(hari.filter((h) => h.acara.length > 0).map((h) => h.tanggal))

  return (
    <>
      <h1 className="px-1 pt-2 text-2xl font-extrabold text-navy">Jadwal</h1>

      <nav aria-label="Saring jadwal" className="mt-3 flex gap-2">
        {CHIP.map((c) => (
          <Link key={c.nilai} href={c.nilai === 'semua' ? '/jadwal' : `/jadwal?f=${c.nilai}`} aria-current={f === c.nilai ? 'true' : undefined} className={`flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold ${f === c.nilai ? 'bg-biru text-white' : 'bg-white text-navy shadow-kartu'}`}>
            {c.label}
          </Link>
        ))}
      </nav>

      {/* Lajur tanggal: titik = ada acara; ketuk untuk lompat ke harinya (tanpa JavaScript). */}
      <ol aria-label="Dua pekan ke depan" className="tanpa-bilah mt-3 flex gap-1.5 overflow-x-auto">
        {Array.from({ length: HARI_STRIP }, (_, i) => tambahHari(hariIni, i)).map((t) => {
          const ada = adaAgenda.has(t)
          const isi = (
            <>
              <span className="text-[11px] font-semibold">{HARI_SINGKAT[hariKe(t)]}</span>
              <span className="text-lg font-extrabold leading-none">{bagian(t).tanggal}</span>
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${ada ? 'bg-biru' : 'bg-transparent'}`} />
            </>
          )
          const kelas = `flex min-h-[64px] w-[48px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl ${t === hariIni ? 'bg-navy text-white' : 'bg-white text-navy shadow-kartu'}`
          return <li key={t}>{ada ? <a href={`#d-${t}`} className={kelas} aria-label={`${labelHari(t, hariIni)}, ada acara`}>{isi}</a> : <span className={`${kelas} opacity-60`}>{isi}</span>}</li>
        })}
      </ol>

      {hari.length === 0 ? (
        <Kartu><Kosong>Belum ada {f === 'semua' ? 'jadwal' : f === 'ibadah' ? 'jadwal ibadah' : 'kegiatan'} dalam {RENTANG_HARI} hari ke depan.</Kosong></Kartu>
      ) : (
        hari.map((h) => (
          <Kartu key={h.tanggal} className="scroll-mt-20">
            <div id={`d-${h.tanggal}`}>
              <h2 className="text-base font-extrabold text-navy">{labelHari(h.tanggal, hariIni)}</h2>
              {labelHari(h.tanggal, hariIni).includes(',') ? null : <p className="text-xs text-redup">{HARI_SINGKAT[hariKe(h.tanggal)]}, {bagian(h.tanggal).tanggal}/{bagian(h.tanggal).bulan}</p>}
              {h.penanda.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{h.penanda.map((p) => <ChipPenanda key={p.id} p={p} />)}</div>}
              {h.acara.length > 0 && <ul className="mt-1 divide-y divide-garis">{h.acara.map((a) => <BarisAcara key={a.id} a={a} />)}</ul>}
            </div>
          </Kartu>
        ))
      )}
    </>
  )
}
