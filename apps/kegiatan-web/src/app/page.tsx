import { BerandaRedirect } from '@/components/BerandaRedirect'

// Halaman pengalih ke /login atau /program: jangan diprerender statis. Sajian statis pernah membuat HTML lama
// (merujuk layout lama yang sudah tidak ada) tetap disajikan setelah deploy → "Application error" di browser baru.
export const dynamic = 'force-dynamic'

export default function Beranda() {
  return <BerandaRedirect />
}
