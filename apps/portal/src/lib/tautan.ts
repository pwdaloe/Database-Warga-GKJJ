/** Tautan luar hanya ditampilkan bila https (pertahanan berlapis; API sudah menyaring). */
export function tautanAman(u: string | null | undefined): string | null {
  if (!u) return null
  try {
    return new URL(u).protocol === 'https:' ? u : null
  } catch {
    return null
  }
}
