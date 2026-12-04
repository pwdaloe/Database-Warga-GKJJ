'use client'

import clsx from 'clsx'
import { useState } from 'react'
import { NavKalender } from '@/components/NavKalender'
import { PekanView } from '@/components/jadwal/PekanView'
import { RutinView } from '@/components/jadwal/RutinView'

export default function HalamanJadwal() {
  const [tab, setTab] = useState<'pekan' | 'rutin'>('pekan')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-marine-900 sm:text-xl">Jadwal ibadah dan kegiatan</h1>
          <p className="text-sm text-gray-500">Kebaktian dan kegiatan berjam per ruangan. Bentrok ruangan dicegah otomatis.</p>
        </div>
        <NavKalender aktif="jadwal" />
      </div>
      <div role="tablist" className="flex w-max gap-1 rounded-xl bg-gray-100 p-1">
        {([['pekan', 'Pekan'], ['rutin', 'Jadwal rutin']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={clsx('min-h-[40px] rounded-lg px-4 text-sm', tab === k ? 'bg-white font-medium shadow-sm' : 'text-gray-600')}>{l}</button>)}
      </div>
      {tab === 'pekan' ? <PekanView /> : <RutinView />}
    </div>
  )
}
