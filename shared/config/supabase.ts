// Pemilih target Supabase lewat .env. Mode dev/test memakai Supabase cloud (staging), mode live memakai Supabase VPS.
// Dipakai nuxt.config.ts sebelum aplikasi berjalan, jadi hanya boleh bergantung pada nilai env (bukan fitur Nuxt).

export type TargetSupabase = 'cloud' | 'vps'
export type HasilTargetSupabase = {
  target: TargetSupabase
  /** Nilai "test" (dev/cloud) atau "live" (VPS) untuk NUXT_PUBLIC_APP_MODE. */
  mode: 'test' | 'live'
  url: string
  anonKey: string
  serviceRoleKey: string
}

type Env = Record<string, string | undefined>

const NAMA_VARIABEL = {
  cloud: ['SUPABASE_CLOUD_URL', 'SUPABASE_CLOUD_ANON_KEY', 'SUPABASE_CLOUD_SERVICE_ROLE_KEY'],
  vps: ['SUPABASE_VPS_URL', 'SUPABASE_VPS_ANON_KEY', 'SUPABASE_VPS_SERVICE_ROLE_KEY']
} as const

export function modeDariEnv(env: Env): 'test' | 'live' {
  const nilai = (env.NUXT_PUBLIC_APP_MODE ?? 'dev').trim().toLowerCase()
  if (nilai === 'live') return 'live'
  if (nilai === 'dev' || nilai === 'test') return 'test'
  throw new Error(`NUXT_PUBLIC_APP_MODE="${env.NUXT_PUBLIC_APP_MODE}" tidak dikenal. Pakai "dev" (Supabase cloud) atau "live" (Supabase VPS).`)
}

/**
 * Mengembalikan target yang dipilih, atau `undefined` bila saklar tidak dipakai
 * (tidak ada variabel SUPABASE_CLOUD_* / SUPABASE_VPS_*), sehingga pengaturan lama lewat NUXT_* tetap berlaku.
 */
export function pilihTargetSupabase(env: Env): HasilTargetSupabase | undefined {
  const adaSaklar = [...NAMA_VARIABEL.cloud, ...NAMA_VARIABEL.vps].some(nama => env[nama]?.trim())
  if (!adaSaklar) return undefined

  const mode = modeDariEnv(env)
  const target: TargetSupabase = mode === 'live' ? 'vps' : 'cloud'
  const [namaUrl, namaAnon, namaService] = NAMA_VARIABEL[target]
  const url = env[namaUrl]?.trim() ?? ''
  const anonKey = env[namaAnon]?.trim() ?? ''
  const serviceRoleKey = env[namaService]?.trim() ?? ''
  const kosong = [[namaUrl, url], [namaAnon, anonKey], [namaService, serviceRoleKey]].filter(([, nilai]) => !nilai).map(([nama]) => nama)
  if (kosong.length) throw new Error(`Mode ${mode === 'live' ? 'live' : 'dev'} memakai Supabase ${target}, tetapi variabel ini belum diisi: ${kosong.join(', ')}.`)

  // Variabel lama (NUXT_*) akan menimpa nilai pilihan saat runtime; jangan biarkan diam-diam menembak target lain.
  const lama: [string, string][] = [['NUXT_PUBLIC_SUPABASE_URL', url], ['NUXT_PUBLIC_SUPABASE_ANON_KEY', anonKey], ['NUXT_SUPABASE_SERVICE_ROLE_KEY', serviceRoleKey]]
  const bentrok = lama.filter(([nama, dipilih]) => env[nama]?.trim() && env[nama]?.trim() !== dipilih).map(([nama]) => nama)
  if (bentrok.length) throw new Error(`Variabel lama ${bentrok.join(', ')} berbeda dari target ${target} yang dipilih mode ${mode === 'live' ? 'live' : 'dev'}. Hapus variabel itu dari .env agar tidak menimpa pilihan.`)

  return { target, mode, url, anonKey, serviceRoleKey }
}
