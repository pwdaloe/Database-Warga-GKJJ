/**
 * Draf awal halaman info portal, disarikan dari bagian TETAP Warta Gereja (edisi 50, 13 Des 2026). Semua berstatus DISEMBUNYIKAN:
 * admin memeriksa isi (terutama nomor rekening dan jam) lalu menerbitkannya. Sengaja tidak memuat nomor telepon pribadi pengurus,
 * rekening atas nama perorangan, daftar warga sakit, atestasi, maupun pelayanan pernikahan tertentu.
 */
export interface HalamanAwal { slug: string; judul: string; urutan: number; isi: string }

export const HALAMAN_INFO_AWAL: readonly HalamanAwal[] = [
  {
    slug: 'tentang-gkj-jakarta',
    judul: 'Tentang GKJ Jakarta',
    urutan: 1,
    isi: `**Gereja Kristen Jawa Jakarta** (anggota Persekutuan Gereja-Gereja di Indonesia)

Jl. Balai Pustaka Timur No. 1, Rawamangun, Jakarta 13220
Telp./Fax. 021-4893435 / 4752162
Surel: gkjjkt@bitnet.net.id
Situs: https://www.gkjjakarta.org

## Visi
Bertumbuh dalam iman, peduli dalam kasih, dan relevan bagi kota.

## Misi
1. Iman yang berakar dan diwariskan.
2. Kasih yang nyata bagi sesama dan bumi (lingkungan alam).
3. Keluarga dan anak muda yang berdaya dan berkembang.
4. Pelayanan yang adaptif (mudah menyesuaikan dengan keadaan atau perubahan) dan terbuka.
5. Gereja yang dikelola secara terbuka dan berdampak.`,
  },
  {
    slug: 'pelayanan-kantor',
    judul: 'Pelayanan Kantor dan Piket Pendeta',
    urutan: 2,
    isi: `## Jam pelayanan kantor
- Selasa, Rabu, Kamis, Jumat, Sabtu: pukul 09.00 – 17.00 WIB
- Minggu: pukul 06.00 – 17.00 WIB

## Jadwal piket pendeta
Pukul 10.00 – 14.00 WIB. Hari dan nama pendeta piket dapat berubah; periksa warta pekan berjalan.

## Pusat Informasi dan Saran
Majelis GKJ Jakarta menyediakan Pusat Informasi dan Saran melalui WhatsApp (hanya WhatsApp): **0811 1021642**. Jemaat yang memerlukan informasi atau ingin memberi saran dapat menghubungi nomor tersebut.`,
  },
  {
    slug: 'tata-cara-persembahan',
    judul: 'Tata Cara Menyampaikan Persembahan',
    urutan: 3,
    isi: `Persembahan dapat disampaikan dengan cara berikut:
1. Memasukkan persembahan ke dalam kantong persembahan yang diedarkan.
2. Memasukkan persembahan ke kotak persembahan di depan altar.
3. Transfer ke rekening bank:
   - Bank Mandiri, 006-00-8800042-1, a.n. Gereja Kristen Jawa
   - Bank BRI, 0530-01-000458-56-7, a.n. Gereja Kristen Jawa Jakarta
4. QRIS GKJ Jakarta (dapat memakai Gopay, OVO, Dana, LinkAja).

## Kode jenis persembahan
Tambahkan kode di tiga digit terakhir nominal transfer, misalnya Rp 50.001.

- 001 Persembahan Minggu
- 002 Persembahan Bulanan
- 003 Persembahan Perpuluhan
- 004 Persembahan Syukur
- 005 Persembahan Aksi Puasa
- 006 Persembahan Undhuh-undhuh
- 007 Persembahan Bazar Undhuh-undhuh
- 008 Persembahan Ibadah Anak
- 009 Persembahan Perjamuan Kudus

## Persembahan khusus
- Aksi Puasa (005): transfer ke Bank Mandiri 006.00.0703158.0, a.n. Gereja Kristen Jawa.
- Pembangunan Gedung Gereja: Bank Mandiri 006-00-0525396-2, a.n. Penggalangan Dana GKJ Jakarta.`,
  },
  {
    slug: 'peneguhan-pernikahan',
    judul: 'Prosedur Peneguhan Pernikahan dan Pemberkatan Perkawinan',
    urutan: 4,
    isi: `1. Calon mempelai mengajukan permohonan kepada majelis gereja dengan mengisi formulir yang disediakan, **tiga bulan sebelum** pelaksanaan pernikahan gerejawi.
2. Calon mempelai wajib mengikuti:
   - **Bina Pra Perkawinan** yang diselenggarakan majelis gereja, untuk memahami dasar dan sifat pernikahan Kristen, motivasi, tanggung jawab keluarga Kristen, dan hal lain yang diperlukan.
   - **Percakapan gerejawi** mengenai kesungguhan maksud pernikahan dan kesungguhan menjaga kekudusannya.
3. Bila majelis menerima permohonan, rencana pernikahan gerejawi diwartakan dua minggu berturut-turut dalam ibadah hari Minggu.
4. Bila tidak ada keberatan yang sah, pernikahan gerejawi dilaksanakan dalam ibadah khusus dengan pertelaan yang berlaku di sinode GKJ.
5. Bila ada keberatan yang sah, majelis menangguhkan pelaksanaan sampai persoalannya selesai, atau dapat membatalkannya.
6. Bila salah satu calon mempelai warga gereja lain, ia membawa surat penyerahan pernikahan dari gereja asalnya.

**Keterangan:** surat pengantar pernikahan atau penyerahan pemberkatan perkawinan tidak berlaku sebagai surat pindah. Pasangan yang ingin menjadi warga GKJ Jakarta diminta mengurus surat pindah (atestasi) dari gereja asal.`,
  },
  {
    slug: 'panduan-kedukaan',
    judul: 'Panduan Singkat Bila Terjadi Kedukaan',
    urutan: 5,
    isi: `Peristiwa kedukaan sering tidak terduga dan menimbulkan kebingungan. Berikut langkah singkat dari PPK Sumarah.

## Bila meninggal di rumah
1. Hubungi rumah sakit, klinik, puskesmas, atau layanan kesehatan yang dapat menerbitkan Surat Keterangan Penyebab Kematian.
2. Laporkan ke RT/RW/Kelurahan untuk pembuatan Akta Kematian, dengan membawa fotokopi: KTP almarhum, KK almarhum, KTP istri/suami/anak/orang tua almarhum, dan surat keterangan kematian dari RS/puskesmas/klinik.
3. Hubungi **Penatua Kelompok atau Diaken** untuk bantuan pelayanan kedukaan.
4. Bila jenazah dimakamkan dengan ditumpuk di liang makam terdahulu, siapkan **surat IPTM asli** (Izin Penggunaan Tanah Makam).
5. Serahkan fotokopi berikut ke PPK Sumarah untuk pengurusan di TPU: akta kematian atau surat pengantar RT/RW/Kelurahan, KTP almarhum, KK almarhum, KTP istri/suami/anak/orang tua almarhum, dan surat keterangan kematian.

## Bila meninggal di rumah sakit
Langkahnya sama, dimulai dari melapor ke RT/RW/Kelurahan (langkah 2 di atas).`,
  },
]
