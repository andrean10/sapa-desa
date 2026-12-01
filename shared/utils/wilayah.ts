// Kode wilayah mengikuti Kemendagri: kabupaten 14.71, kecamatan 14.71.01, desa 14.71.01.1001.
// Kecamatan dan desa selalu berawalan kode induknya, jadi filter wilayah cukup memakai awalan kode.
const POLA_ID_WILAYAH = /^\d{2}\.\d{2}(\.\d{2}(\.\d{4})?)?$/

export function idWilayahValid(nilai: unknown): nilai is string {
  return typeof nilai === 'string' && POLA_ID_WILAYAH.test(nilai)
}

export type FilterWilayah = { kabupatenId?: string; kecamatanId?: string; desaId?: string }

/** Kondisi untuk kolom desa_kelurahan_id: sama persis (desa) atau berawalan kode induk (kecamatan/kabupaten). */
export function kondisiWilayah(filter: FilterWilayah): { eq: string } | { awalan: string } | null {
  if (filter.desaId) return { eq: filter.desaId }
  if (filter.kecamatanId) return { awalan: `${filter.kecamatanId}.` }
  if (filter.kabupatenId) return { awalan: `${filter.kabupatenId}.` }
  return null
}
