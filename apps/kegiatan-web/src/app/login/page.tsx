'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { pesanGalat } from '@/lib/api'
import Link from 'next/link'
import { useDukunganPublik, useVersi } from '@/hooks/useData'
import { tautanResetPassword } from '@/lib/dukungan'
import { MessageCircle } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Bidang, Input, InputPassword, Kartu, Pemberitahuan, Tombol } from '@/components/ui'

export default function HalamanLogin() {
  const { login } = useAuth()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const versi = useVersi()
  const dukungan = useDukunganPublik()
  const tautanReset = tautanResetPassword(dukungan.data, username)

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setSibuk(true)
    setGalat('')
    try {
      const u = await login(username.trim(), password)
      router.replace(u.wajibGantiPassword ? '/ganti-password' : '/program')
    } catch (err) {
      setGalat(pesanGalat(err, 'Tidak dapat masuk. Periksa username dan password.'))
    } finally {
      setSibuk(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-marine-700 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-5 flex flex-col items-center text-center text-white">
          <Logo ukuran={80} className="mb-3 p-1" />
          <h1 className="text-xl font-bold">Kegiatan GKJ Jakarta</h1>
          <p className="mt-1 text-sm text-marine-100">Pengajuan kegiatan dan anggaran UPK</p>
        </div>
        <Kartu>
          <form onSubmit={kirim} className="space-y-4">
            <Bidang label="Username" wajib>
              <Input autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </Bidang>
            <Bidang label="Password" wajib>
              <InputPassword autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Bidang>
            {galat && <Pemberitahuan nada="merah">{galat}</Pemberitahuan>}
            <Tombol type="submit" sibuk={sibuk} className="w-full">Masuk</Tombol>
          </form>
        </Kartu>
        <p className="mt-4 text-center text-xs text-marine-100">
          {tautanReset ? (
            <a href={tautanReset} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 underline underline-offset-2">
              <MessageCircle size={14} /> Lupa password? Minta reset lewat WhatsApp
            </a>
          ) : (
            'Lupa password? Hubungi sekretariat gereja.'
          )}
        </p>
        <p className="text-center text-xs text-marine-100/80">Belum punya akun? Hubungi sekretariat gereja.</p>
        <p className="mt-2 text-center text-xs text-marine-100">
          <Link href="/panduan" className="inline-flex min-h-[44px] items-center underline underline-offset-2">Panduan cara mengisi formulir</Link>
        </p>
        {versi.data && (
          <p className="mt-2 text-center text-xs text-marine-100/80">
            <Link href="/versi" className="underline-offset-2 hover:underline">Versi {versi.data.versi} · Apa yang baru</Link>
          </p>
        )}
      </div>
    </main>
  )
}
