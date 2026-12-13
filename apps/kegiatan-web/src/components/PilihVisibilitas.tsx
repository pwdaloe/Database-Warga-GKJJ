import type { Visibilitas } from '@/lib/tipe'
import { Bidang, Select } from '@/components/ui'

/** Pilihan "siapa yang dapat melihat". Untuk saat ini portal jemaat hanya menayangkan Publik; "Masuk" (khusus warga login) belum dipakai dan hanya muncul bila data lama sudah memilikinya. */
export function PilihVisibilitas({ nilai, ubah }: { nilai: Visibilitas; ubah: (v: Visibilitas) => void }) {
  return (
    <Bidang label="Siapa yang dapat melihat" petunjuk={nilai === 'INTERNAL' ? 'Hanya pengguna aplikasi ini; tidak tampil di portal jemaat.' : 'Publik tampil di portal jemaat (my.gkjjakarta.org) dan dapat dibaca siapa pun. Pilih Publik hanya untuk acara yang memang untuk jemaat; rapat dan urusan pengurus tetap Internal.'}>
      <Select value={nilai} onChange={(e) => ubah(e.target.value as Visibilitas)}>
        <option value="PUBLIK">Publik (tampil di portal jemaat)</option>
        <option value="INTERNAL">Internal (hanya pengurus)</option>
        {nilai === 'MASUK' && <option value="MASUK">Hanya warga yang masuk</option>}
      </Select>
    </Bidang>
  )
}
