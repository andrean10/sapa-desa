import { createError, getQuery, type H3Event } from 'h3'
import { z } from 'zod'
import { idWilayahValid } from '../../shared/utils/wilayah'
import { buatClientSesiUser } from '../utils/supabase'
import { pilihanWilayahLaporan } from '../models/wilayah.model'
import { profilSesi } from './auth.controller'

/** Pilihan wilayah untuk filter laporan. UPT dibatasi ke wilayah kerja kantornya; Kanwil/admin boleh memilih UPT (kantorId) atau semua. */
export async function pilihanWilayahFilter(event: H3Event) {
  const profil = await profilSesi(event)
  const query = getQuery(event)
  const kabupatenId = query.kabupatenId || undefined
  const kecamatanId = query.kecamatanId || undefined
  const kantorQuery = query.kantorId || undefined
  if ((kabupatenId !== undefined && !idWilayahValid(kabupatenId)) || (kecamatanId !== undefined && !idWilayahValid(kecamatanId)) || (kantorQuery !== undefined && !z.string().uuid().safeParse(kantorQuery).success)) {
    throw createError({ statusCode: 400, statusMessage: 'Pilihan wilayah tidak valid.' })
  }
  const kantorId = profil.peran === 'upt' ? profil.kantor_id ?? undefined : kantorQuery as string | undefined
  if (profil.peran === 'upt' && !kantorId) throw createError({ statusCode: 403, statusMessage: 'Akun UPT belum terhubung ke kantor.' })
  const hasil = await pilihanWilayahLaporan(buatClientSesiUser(event), { kantorId, kabupatenId: kabupatenId as string | undefined, kecamatanId: kecamatanId as string | undefined })
  if (hasil.kabupaten.error || hasil.kecamatan.error || hasil.desa.error) throw createError({ statusCode: 503, statusMessage: 'Pilihan wilayah belum dapat dimuat.' })
  return { kabupaten: hasil.kabupaten.data ?? [], kecamatan: hasil.kecamatan.data ?? [], desa: hasil.desa.data ?? [] }
}
