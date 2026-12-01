// "Lainnya" (dan "Lain-lain") selalu paling bawah di daftar pilihan, apa pun urutan lainnya.
const POLA_LAINNYA = /^\s*lain(nya|[\s-]?lain)?\s*$/i

const adalahLainnya = (nama: string) => POLA_LAINNYA.test(nama)

/** Urutan stabil: item "Lainnya" dipindah ke akhir, urutan item lain dipertahankan (mis. urut jumlah). */
export function lainnyaTerakhir<T>(items: readonly T[], ambilNama: (item: T) => string): T[] {
  return [...items.filter(item => !adalahLainnya(ambilNama(item))), ...items.filter(item => adalahLainnya(ambilNama(item)))]
}

/** Urut abjad (Bahasa Indonesia), lalu "Lainnya" paling bawah. */
export function urutkanNamaLainnyaTerakhir<T>(items: readonly T[], ambilNama: (item: T) => string): T[] {
  return lainnyaTerakhir([...items].sort((a, b) => ambilNama(a).localeCompare(ambilNama(b), 'id')), ambilNama)
}

/** Untuk hasil query Supabase `{ data, error }` yang berisi baris dengan kolom `nama`. */
export function urutkanHasilNama<H extends { data: { nama: string }[] | null }>(hasil: H): H {
  return hasil.data ? { ...hasil, data: urutkanNamaLainnyaTerakhir(hasil.data, item => item.nama) } : hasil
}
