import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../shared/types/database.types'

/** `termasukSistem`: catatan tanpa akun (impor/migrasi data, skrip) ikut ditampilkan; bawaannya disembunyikan. */
export type FilterLog = { akun?: string; tabel?: string; aksi?: string; dari?: string; sampai?: string; termasukSistem?: boolean }
const PER_HALAMAN = 20

/** Log aktivitas (hanya admin yang boleh membaca; RLS menolak akun lain). Terbaru dulu. */
export async function daftarLogAktivitas(client: SupabaseClient<Database>, halaman: number, filter: FilterLog = {}) {
  const awal = (halaman - 1) * PER_HALAMAN
  let query = client.from('log_aktivitas')
    .select('id, waktu, akun_id, username, peran, kantor_id, aksi, tabel, baris_id, data_lama, data_baru, keterangan', { count: 'exact' })
    .order('waktu', { ascending: false })
    .range(awal, awal + PER_HALAMAN - 1)
  if (!filter.termasukSistem) query = query.not('akun_id', 'is', null)
  if (filter.akun) query = query.ilike('username', `%${filter.akun}%`)
  if (filter.tabel) query = query.eq('tabel', filter.tabel)
  if (filter.aksi) query = query.eq('aksi', filter.aksi)
  if (filter.dari) query = query.gte('waktu', `${filter.dari}T00:00:00+07:00`)
  if (filter.sampai) query = query.lte('waktu', `${filter.sampai}T23:59:59.999+07:00`)
  const hasil = await query
  if (hasil.error || !hasil.data?.length) return { ...hasil, kantor: [] as { id: string; nama_singkat: string }[] }
  const idKantor = [...new Set(hasil.data.flatMap(item => item.kantor_id ? [item.kantor_id] : []))]
  const kantor = idKantor.length ? await client.from('kantor_imigrasi').select('id, nama_singkat').in('id', idKantor) : { data: [], error: null }
  if (kantor.error) return { ...hasil, error: kantor.error, kantor: [] }
  return { ...hasil, kantor: kantor.data ?? [] }
}
