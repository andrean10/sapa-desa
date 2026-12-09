import { createError, getQuery, getRequestURL, getRouterParam, readBody, type H3Event } from 'h3'
import { z } from 'zod'
import { AUTH_EMAIL_DOMAIN } from '../../shared/config/app'
import { profilSesi } from './auth.controller'
import { buatClientServiceRole, buatClientSesiUser } from '../utils/supabase'
import { AKSI_LOG, TABEL_LOG } from '../../shared/config/teks'
import { daftarLogAktivitas } from '../models/log.model'
import { hapusFotoLaporan } from '../models/publik.model'
import { hapusLaporanAdmin, apakahAdminAktifTerakhir, buatAkunAdmin, cabutSemuaSesiAkun, linkImpersonasiAdmin, resetPasswordAkunAdmin, ubahAkunAktifAdmin } from '../models/admin.model'

async function pastikanAdmin(event: H3Event) {
  const profil = await profilSesi(event)
  if (profil.peran !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Fitur ini hanya untuk admin.' })
  return profil
}

export async function buatAkun(event: H3Event) {
  await pastikanAdmin(event)
  const parsed = z.object({ username: z.string().min(3).max(50).regex(/^[a-z0-9._-]+$/), nama_tampil: z.string().trim().min(1).max(100), peran: z.enum(['admin','kanwil','upt']), kantor_id: z.string().uuid().nullable(), password: z.string().min(8).max(72) }).strict().safeParse(await readBody(event))
  if (!parsed.success || (parsed.data.peran === 'upt') !== Boolean(parsed.data.kantor_id)) throw createError({ statusCode: 400, statusMessage: 'Data akun tidak valid.' })
  const hasil = await buatAkunAdmin(buatClientServiceRole(), parsed.data, AUTH_EMAIL_DOMAIN)
  if (hasil.error) throw createError({ statusCode: 422, statusMessage: hasil.error.message === 'Akun UPT untuk kantor tersebut sudah tersedia.' ? hasil.error.message : 'Akun gagal dibuat. Periksa username dan data kantor.' })
  return { berhasil: true }
}

export async function resetPassword(event: H3Event) {
  await pastikanAdmin(event)
  const id = getRouterParam(event, 'id')
  const parsed = z.object({ password: z.string().min(8).max(72) }).strict().safeParse(await readBody(event))
  if (!id || !z.string().uuid().safeParse(id).success || !parsed.success) throw createError({ statusCode: 400, statusMessage: 'Data reset password tidak valid.' })
  const { error } = await resetPasswordAkunAdmin(buatClientServiceRole(), id, parsed.data.password)
  if (error) throw createError({ statusCode: 422, statusMessage: 'Password gagal diperbarui.' })
  // Semua perangkat akun ini harus login ulang dengan password baru. Gagal mencabut sesi tidak membatalkan reset.
  const service = buatClientServiceRole()
  const akun = await service.from('profiles').select('username').eq('id', id).maybeSingle()
  const sesiDicabut = akun.data ? await cabutSemuaSesiAkun(service, `${akun.data.username}@${AUTH_EMAIL_DOMAIN}`, parsed.data.password).catch(() => false) : false
  return { berhasil: true, sesiDicabut }
}

export async function ubahAktif(event: H3Event) {
  const profil = await pastikanAdmin(event)
  const id = getRouterParam(event, 'id')
  const parsed = z.object({ aktif: z.boolean() }).strict().safeParse(await readBody(event))
  if (!id || !z.string().uuid().safeParse(id).success || !parsed.success) throw createError({ statusCode: 400, statusMessage: 'Data status akun tidak valid.' })
  const service = buatClientServiceRole()
  if (!parsed.data.aktif) {
    // Cegah kunci-diri: admin tidak boleh menonaktifkan akunnya sendiri atau admin aktif terakhir.
    if (id === profil.id) throw createError({ statusCode: 409, statusMessage: 'Akun yang sedang Anda pakai tidak dapat dinonaktifkan.' })
    if (await apakahAdminAktifTerakhir(service, id)) throw createError({ statusCode: 409, statusMessage: 'Minimal satu akun admin harus tetap aktif.' })
  }
  const hasil = await ubahAkunAktifAdmin(service, id, parsed.data.aktif)
  if (hasil.error || !hasil.data) throw createError({ statusCode: 404, statusMessage: 'Akun tidak ditemukan atau gagal diperbarui.' })
  return { berhasil: true }
}

export async function impersonasi(event: H3Event) {
  await pastikanAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id || !z.string().uuid().safeParse(id).success) throw createError({ statusCode: 400, statusMessage: 'ID akun tidak valid.' })
  const service = buatClientServiceRole()
  const { data: akun, error } = await service.from('profiles').select('username, aktif').eq('id', id).maybeSingle()
  if (error || !akun?.aktif) throw createError({ statusCode: 404, statusMessage: 'Akun aktif tidak ditemukan.' })
  const tujuan = new URL('/auth/confirm', getRequestURL(event).origin)
  tujuan.searchParams.set('impersonasi', akun.username)
  const hasil = await linkImpersonasiAdmin(service, `${akun.username}@${AUTH_EMAIL_DOMAIN}`, tujuan.toString())
  // Pakai hashed_token + verifyOtp di /auth/confirm. action_link GoTrue menaruh token di URL fragment,
  // sedangkan halaman konfirmasi membaca token_hash dari query.
  const tokenHash = hasil.data?.properties?.hashed_token
  if (hasil.error || !tokenHash) throw createError({ statusCode: 422, statusMessage: 'Tautan impersonasi gagal dibuat.' })
  tujuan.searchParams.set('token_hash', tokenHash)
  tujuan.searchParams.set('type', 'magiclink')
  return { url: tujuan.toString() }
}

/** Daftar log aktivitas (khusus admin). Filter: akun (username), tabel, aksi, rentang tanggal WIB. */
export async function daftarLog(event: H3Event) {
  await pastikanAdmin(event)
  const query = getQuery(event)
  const halaman = Number(query.halaman ?? 1)
  const teks = (nilai: unknown) => typeof nilai === 'string' && nilai ? nilai : undefined
  const akun = teks(query.akun)?.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 50)
  const tabel = teks(query.tabel)
  const aksi = teks(query.aksi)
  const dari = teks(query.dari)
  const sampai = teks(query.sampai)
  const termasukSistem = query.sistem === 'true'
  const tanggalValid = (nilai?: string) => !nilai || /^\d{4}-\d{2}-\d{2}$/.test(nilai)
  if (!Number.isInteger(halaman) || halaman < 1 || (tabel && !TABEL_LOG.some(item => item.value === tabel)) || (aksi && !AKSI_LOG.some(item => item.value === aksi)) || !tanggalValid(dari) || !tanggalValid(sampai) || (dari && sampai && dari > sampai)) {
    throw createError({ statusCode: 400, statusMessage: 'Filter log tidak valid.' })
  }
  const hasil = await daftarLogAktivitas(buatClientSesiUser(event), halaman, { akun, tabel, aksi, dari, sampai, termasukSistem })
  if (hasil.error) throw createError({ statusCode: 503, statusMessage: 'Log aktivitas belum dapat dimuat.' })
  return { data: hasil.data ?? [], total: hasil.count ?? 0, halaman, kantor: hasil.kantor }
}

/** Hapus aduan masyarakat (khusus admin, untuk membersihkan data uji). Foto di storage ikut dihapus. */
export async function hapusAduan(event: H3Event) {
  await pastikanAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id || !z.string().uuid().safeParse(id).success) throw createError({ statusCode: 400, statusMessage: 'ID aduan tidak valid.' })
  const { data, error } = await hapusLaporanAdmin(buatClientSesiUser(event), id)
  if (error) {
    const pesan = error.message
    if (error.code === 'PGRST202' || /could not find the function/i.test(pesan)) throw createError({ statusCode: 501, statusMessage: 'Fitur hapus aduan belum aktif di database. Jalankan migrasi fungsi hapus_laporan terlebih dahulu.' })
    if (/tidak ditemukan/i.test(pesan)) throw createError({ statusCode: 404, statusMessage: 'Aduan tidak ditemukan.' })
    if (/dirujuk/i.test(pesan)) throw createError({ statusCode: 409, statusMessage: 'Aduan ini dirujuk sebagai laporan sebelumnya oleh aduan lain. Hapus aduan tindak lanjutnya terlebih dahulu.' })
    if (/hanya admin/i.test(pesan)) throw createError({ statusCode: 403, statusMessage: 'Hanya admin yang dapat menghapus aduan.' })
    throw createError({ statusCode: 503, statusMessage: 'Aduan belum dapat dihapus.' })
  }
  // Berkas foto dihapus belakangan; kegagalan di sini tidak membatalkan penghapusan data.
  if (data?.foto_path) await hapusFotoLaporan(data.foto_path).catch(() => undefined)
  return { berhasil: true, kode_pelacakan: data?.kode_pelacakan ?? null }
}
