import type { Metadata } from 'next'
import Link from 'next/link'
import { ChipPenanda, Gagal, Kartu, Kosong } from '@/components/Komponen'
import { penandaPadaTanggal } from '@/lib/agenda'
import { ambilKalender } from '@/lib/data'
import { URL_ICS, URL_ICS_WEBCAL } from '@/lib/situs'
import { bagian, bulanIso, bulanValid, geserBulan, hariIniWib, HARI_SINGKAT, hariKe, kisiBulan, NAMA_BULAN, tambahHari } from '@/lib/tanggal'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Kalender' }

export default async function Kalender({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const hariIni = hariIniWib()
  const q = (await searchParams).bulan
  const { tahun, bulan } = q && bulanValid(q) ? { tahun: Number(q.slice(0, 4)), bulan: Number(q.slice(5, 7)) } : { tahun: bagian(hariIni).tahun, bulan: bagian(hariIni).bulan }
  const kisi = kisiBulan(tahun, bulan)
  const dari = kisi[0]![0]!.iso
  const sampai = kisi[kisi.length - 1]![6]!.iso
  const data = await ambilKalender(dari, sampai)
  const sebelum = geserBulan(tahun, bulan, -1)
  const sesudah = geserBulan(tahun, bulan, 1)

  const awalBulan = `${bulanIso(tahun, bulan)}-01`
  const akhirBulan = tambahHari(`${bulanIso(sesudah.tahun, sesudah.bulan)}-01`, -1)
  const daftar = (data?.penanda ?? []).filter((p) => p.mulai <= akhirBulan && p.selesai >= awalBulan)
  const tema = (data?.tema ?? []).filter((t) => t.tahun === tahun && t.bulan === bulan)

  return (
    <>
      <div className="mt-2 flex items-center justify-between">
        <Link href={`/kalender?bulan=${bulanIso(sebelum.tahun, sebelum.bulan)}`} aria-label="Bulan sebelumnya" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-bold text-navy shadow-kartu">‹</Link>
        <h1 className="text-center text-xl font-extrabold text-navy">{NAMA_BULAN[bulan - 1]} {tahun}</h1>
        <Link href={`/kalender?bulan=${bulanIso(sesudah.tahun, sesudah.bulan)}`} aria-label="Bulan berikutnya" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-bold text-navy shadow-kartu">›</Link>
      </div>

      {!data ? (
        <Gagal />
      ) : (
        <>
          {tema.map((t) => (
            <p key={t.nama} className="mt-3 rounded-2xl bg-[#E3F6EC] px-4 py-3 text-sm font-semibold text-[#0F5C3A]">
              Tema bulan ini: {t.nama}{t.tanggalBelumPasti ? ' (tanggal kegiatan menyusul)' : ''}
            </p>
          ))}

          <Kartu>
            <table className="w-full table-fixed border-collapse text-center" aria-label={`Kalender ${NAMA_BULAN[bulan - 1]} ${tahun}`}>
              <thead>
                <tr>{HARI_SINGKAT.map((h, i) => <th key={h} scope="col" className={`pb-2 text-[11px] font-bold ${i === 0 ? 'text-merah' : 'text-redup'}`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {kisi.map((pekan) => (
                  <tr key={pekan[0]!.iso}>
                    {pekan.map((s, i) => {
                      const tanda = penandaPadaTanggal(data.penanda, s.iso)
                      return (
                        <td key={s.iso} className="p-0.5">
                          <div className={`mx-auto flex h-12 w-full flex-col items-center justify-start rounded-xl pt-1 ${s.iso === hariIni ? 'bg-navy text-white' : ''} ${s.diBulanIni ? '' : 'opacity-30'}`}>
                            <span className={`text-sm font-bold ${s.iso !== hariIni && i === 0 ? 'text-merah' : ''}`}>{s.tanggal}</span>
                            <span className="mt-1 flex gap-0.5" aria-hidden>
                              {tanda.slice(0, 3).map((p) => <span key={p.id} className="h-2 w-2 rounded-full border border-black/10" style={{ background: p.warna?.hex ?? '#9DB2CC' }} />)}
                            </span>
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Kartu>

          <Kartu judul="Penanda bulan ini">
            {daftar.length === 0 ? (
              <Kosong>Tidak ada penanda pada bulan ini.</Kosong>
            ) : (
              <ul className="divide-y divide-garis">
                {daftar.map((p) => (
                  <li key={p.id} className="flex gap-3 py-2.5">
                    <span className="w-[84px] shrink-0 text-[13px] font-bold text-navy">
                      {HARI_SINGKAT[hariKe(p.mulai)]}, {bagian(p.mulai).tanggal}
                      {p.selesai !== p.mulai && <span className="block text-xs font-medium text-redup">s.d. {bagian(p.selesai).tanggal} {NAMA_BULAN[bagian(p.selesai).bulan - 1]!.slice(0, 3)}</span>}
                    </span>
                    <div className="min-w-0"><ChipPenanda p={p} /><p className="mt-1 text-xs text-redup">{p.kategori.label}</p></div>
                  </li>
                ))}
              </ul>
            )}
          </Kartu>

          <Kartu judul="Langganan kalender">
            <p className="text-sm text-redup">Tambahkan jadwal ibadah dan kalender gerejawi ke Google Calendar atau Kalender iPhone. Pembaruan masuk otomatis.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={URL_ICS_WEBCAL} className="flex min-h-[46px] items-center rounded-xl bg-biru px-4 text-sm font-bold text-white">Langganan</a>
              <a href={URL_ICS} download className="flex min-h-[46px] items-center rounded-xl bg-[#EEF4FB] px-4 text-sm font-bold text-navy">Unduh berkas .ics</a>
            </div>
          </Kartu>
        </>
      )}
    </>
  )
}
