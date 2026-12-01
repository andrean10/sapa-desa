import { createError, setHeader, type H3Event } from 'h3'
import { profilSesi } from './auth.controller'

// Nama berkas: {d|m}-{login|upt-...|kanwil-...}; d = tampilan komputer, m = tampilan HP.
const POLA_GAMBAR = /^[dm]-(login|upt-[a-z0-9-]+|kanwil-[a-z0-9-]+)$/

export type HasilAkses = 'ok' | 'tidak-ada' | 'dilarang'

/** Aturan akses: UPT melihat gambar UPT, Kanwil gambar Kanwil, admin semuanya; gambar login untuk semua petugas. */
export function aksesGambarPanduan(nama: string, peran: 'admin' | 'kanwil' | 'upt'): HasilAkses {
  if (!POLA_GAMBAR.test(nama)) return 'tidak-ada'
  const bagian = nama.slice(2)
  const khususPeran = bagian.startsWith('upt-') ? 'upt' : bagian.startsWith('kanwil-') ? 'kanwil' : null
  return peran !== 'admin' && khususPeran && khususPeran !== peran ? 'dilarang' : 'ok'
}

export async function gambarPanduanPetugas(event: H3Event) {
  const profil = await profilSesi(event)
  const nama = String(event.context.params?.nama ?? '').replace(/\.webp$/, '')
  const akses = aksesGambarPanduan(nama, profil.peran)
  if (akses === 'tidak-ada') throw createError({ statusCode: 404, statusMessage: 'Gambar tidak ditemukan.' })
  if (akses === 'dilarang') throw createError({ statusCode: 403, statusMessage: 'Anda tidak berhak melihat gambar ini.' })

  const isi = await useStorage('assets:server').getItemRaw<Uint8Array>(`panduan/${nama}.webp`)
  if (!isi) throw createError({ statusCode: 404, statusMessage: 'Gambar tidak ditemukan.' })
  setHeader(event, 'Content-Type', 'image/webp')
  setHeader(event, 'Cache-Control', 'private, max-age=3600')
  return isi
}
