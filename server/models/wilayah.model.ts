import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../shared/types/database.types'

/** Pilihan wilayah berjenjang untuk filter laporan: kabupaten (milik kantor bila diberikan), lalu kecamatan, lalu desa. */
export async function pilihanWilayahLaporan(client: SupabaseClient<Database>, filter: { kantorId?: string; kabupatenId?: string; kecamatanId?: string }) {
  let kabupaten = client.from('kabupaten').select('id, nama, jenis').order('nama')
  if (filter.kantorId) kabupaten = kabupaten.eq('kantor_id', filter.kantorId)
  const [kab, kec, desa] = await Promise.all([
    kabupaten,
    filter.kabupatenId ? client.from('kecamatan').select('id, nama').eq('kabupaten_id', filter.kabupatenId).order('nama') : Promise.resolve({ data: [], error: null }),
    filter.kecamatanId ? client.from('desa_kelurahan').select('id, nama, jenis_wilayah').eq('kecamatan_id', filter.kecamatanId).order('nama') : Promise.resolve({ data: [], error: null })
  ])
  return { kabupaten: kab, kecamatan: kec, desa }
}
