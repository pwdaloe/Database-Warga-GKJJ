import Link from 'next/link'
import { BarisAcara, ChipPenanda, Gagal, Kartu, Kosong } from '@/components/Komponen'
import { Pin, Play } from '@/components/ikon'
import { ambilBeranda, ambilInfo } from '@/lib/data'
import { LOKASI_GEREJA } from '@/lib/situs'
import { tautanAman } from '@/lib/tautan'
import { bagian, HARI_SINGKAT, hariKe, jamIndo, labelHari, NAMA_BULAN, tanggalPanjang } from '@/lib/tanggal'
import type { Acara, InfoPortal } from '@/lib/tipe'

export const dynamic = 'force-dynamic' // data dibaca saat diminta (di-cache 60 detik oleh fetch), bukan dibekukan saat build

function KartuKegiatan({ a }: { a: Acara }) {
  const { tanggal, bulan } = bagian(a.tanggal)
  return (
    <li className="w-[240px] shrink-0 snap-start rounded-2xl border border-garis p-3">
      <div className="flex gap-3">
        <span className="flex w-[52px] shrink-0 flex-col items-center justify-center rounded-[10px] bg-[#FDEBEA] py-1.5">
          <span className="text-[10px] font-bold tracking-widest text-merah">{NAMA_BULAN[bulan - 1]!.slice(0, 3).toUpperCase()}</span>
          <span className="text-[22px] font-extrabold leading-tight text-teks">{String(tanggal).padStart(2, '0')}</span>
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-bold leading-snug text-navy">{a.nama}</p>
          <p className="mt-0.5 text-xs text-redup">{HARI_SINGKAT[hariKe(a.tanggal)]}, {jamIndo(a.jamMulai)} – {jamIndo(a.jamSelesai)}</p>
          {a.tempat && <p className="text-xs text-redup">{a.tempat}</p>}
          {a.status === 'TENTATIF' && <p className="mt-1 text-[11px] font-bold text-[#7A4A06]">Tentatif</p>}
        </div>
      </div>
    </li>
  )
}

/** Tombol siaran dan tautan ke halaman info; tidak tampil sama sekali bila belum ada yang diisi. */
function KartuAkses({ info, jamSiaran }: { info: InfoPortal | null; jamSiaran: string[] }) {
  const siaran = tautanAman(info?.siaranUrl)
  const halaman = info?.halaman.slice(0, 4) ?? []
  if (!siaran && halaman.length === 0) return null
  return (
    <Kartu judul="Ikuti & Info" aksi={<Link href="/info" className="text-[13px] font-bold text-biru">Semua info →</Link>}>
      {siaran && (
        <>
          <a href={siaran} target="_blank" rel="noopener noreferrer" className="flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-biru px-4 text-[16px] font-extrabold text-white">
            <Play className="h-6 w-6" /> Ikuti Siaran Ibadah
          </a>
          {jamSiaran.length > 0 && <p className="mt-1.5 text-center text-xs text-redup">Siaran langsung ibadah umum pukul {jamSiaran.map(jamIndo).join(' dan ')} WIB</p>}
        </>
      )}
      {halaman.length > 0 && (
        <ul className={`${siaran ? 'mt-3 ' : ''}divide-y divide-garis`}>
          {halaman.map((h) => (
            <li key={h.slug}>
              <Link href={`/info/${h.slug}`} className="flex min-h-[48px] items-center justify-between gap-3 text-[14px] font-bold text-navy">
                {h.judul}
                <span aria-hidden className="text-biru">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Kartu>
  )
}

export default async function Beranda() {
  const [data, info] = await Promise.all([ambilBeranda(), ambilInfo()])
  const maps = tautanAman(info?.mapsUrl)
  const jamSiaran = (data?.ibadahBerikut?.ibadah ?? []).filter((a) => a.siaran && a.status !== 'DIBATALKAN').map((a) => a.jamMulai)
  return (
    <>
      <section className="rounded-[20px] bg-gradient-to-b from-[#CFE3F7] to-[#EAF2FB] px-5 py-6">
        <p className="text-[11px] font-bold tracking-[.16em] text-[#34507F]">SELAMAT DATANG DI</p>
        <h1 className="mt-1 text-4xl font-extrabold leading-tight text-navy">GKJ Jakarta</h1>
        <p className="mt-2 max-w-[260px] text-[15px] leading-snug">Bertumbuh dalam iman, peduli dalam kasih, dan relevan bagi kota.</p>
      </section>

      <KartuAkses info={info} jamSiaran={jamSiaran} />

      {!data ? (
        <Gagal />
      ) : (
        <>
          <Kartu judul="Ibadah Berikutnya" aksi={<Link href="/jadwal?f=ibadah" className="text-[13px] font-bold text-biru">Semua jadwal →</Link>}>
            {data.ibadahBerikut ? (
              <>
                <p className="-mt-2 text-[13px] text-redup">{labelHari(data.ibadahBerikut.tanggal, data.hariIni) === 'Hari ini' ? `Hari ini · ${tanggalPanjang(data.ibadahBerikut.tanggal)}` : tanggalPanjang(data.ibadahBerikut.tanggal)}</p>
                {data.ibadahBerikut.penanda.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{data.ibadahBerikut.penanda.map((p) => <ChipPenanda key={p.id} p={p} />)}</div>}
                {(['IBADAH_UMUM', 'IBADAH_KATEGORIAL'] as const).map((jenis) => {
                  const baris = data.ibadahBerikut!.ibadah.filter((a) => (jenis === 'IBADAH_UMUM' ? a.jenis === 'IBADAH_UMUM' : a.jenis !== 'IBADAH_UMUM'))
                  if (baris.length === 0) return null
                  return (
                    <div key={jenis} className="mt-3">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-redup">{jenis === 'IBADAH_UMUM' ? 'Ibadah umum' : 'Kebaktian kategorial'}</h3>
                      <ul className="divide-y divide-garis">{baris.map((a) => <BarisAcara key={a.id} a={a} tampilkanUnit={jenis === 'IBADAH_KATEGORIAL'} />)}</ul>
                    </div>
                  )
                })}
                <p className="mt-2 flex items-center gap-1.5 text-[13px] text-redup"><Pin className="h-4 w-4 shrink-0 text-merah" />{info?.alamat ?? LOKASI_GEREJA}</p>
                {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-[44px] items-center text-[13px] font-bold text-biru">Buka di Google Maps →</a>}
              </>
            ) : (
              <Kosong>Jadwal ibadah belum tersedia.</Kosong>
            )}
          </Kartu>

          <Kartu judul="Kegiatan Mendatang" aksi={<Link href="/jadwal?f=kegiatan" className="text-[13px] font-bold text-biru">Lihat semua →</Link>} className="overflow-hidden pr-0">
            {data.kegiatan.length > 0 ? (
              <ul className="tanpa-bilah -mr-0 flex snap-x gap-2.5 overflow-x-auto pr-4">{data.kegiatan.map((a) => <KartuKegiatan key={a.id} a={a} />)}</ul>
            ) : (
              <Kosong>Belum ada kegiatan yang dijadwalkan.</Kosong>
            )}
          </Kartu>

          <Kartu judul="Kalender Gerejawi" aksi={<Link href="/kalender" className="text-[13px] font-bold text-biru">Buka kalender →</Link>}>
            {data.kalender.length > 0 ? (
              <ul className="divide-y divide-garis">
                {data.kalender.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-2.5">
                    <span className="w-[84px] shrink-0 text-[13px] font-bold text-navy">{HARI_SINGKAT[hariKe(p.mulai)]}, {bagian(p.mulai).tanggal} {NAMA_BULAN[bagian(p.mulai).bulan - 1]!.slice(0, 3)}</span>
                    <ChipPenanda p={p} />
                  </li>
                ))}
              </ul>
            ) : (
              <Kosong>Belum ada penanda dalam 90 hari ke depan.</Kosong>
            )}
          </Kartu>
        </>
      )}
    </>
  )
}
