import { describe, expect, it } from 'vitest'
import { pilihTargetSupabase } from './supabase'

const dasar = {
  SUPABASE_CLOUD_URL: 'https://cloud.supabase.co', SUPABASE_CLOUD_ANON_KEY: 'anon-cloud', SUPABASE_CLOUD_SERVICE_ROLE_KEY: 'svc-cloud',
  SUPABASE_VPS_URL: 'https://vps.example.com', SUPABASE_VPS_ANON_KEY: 'anon-vps', SUPABASE_VPS_SERVICE_ROLE_KEY: 'svc-vps'
}

describe('pilihTargetSupabase', () => {
  it('mode dev (atau tidak diisi) memakai cloud', () => {
    expect(pilihTargetSupabase(dasar)?.url).toBe('https://cloud.supabase.co')
    expect(pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'dev' })).toMatchObject({ target: 'cloud', mode: 'test' })
    expect(pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'test' })).toMatchObject({ target: 'cloud', mode: 'test' })
  })

  it('mode live memakai VPS', () => {
    expect(pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'live' })).toMatchObject({ target: 'vps', mode: 'live', url: 'https://vps.example.com', serviceRoleKey: 'svc-vps' })
  })

  it('tanpa variabel saklar mengembalikan undefined (pengaturan lama tetap berlaku)', () => {
    expect(pilihTargetSupabase({ NUXT_PUBLIC_SUPABASE_URL: 'https://x.co' })).toBeUndefined()
  })

  it('menolak mode yang tidak dikenal', () => {
    expect(() => pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'production' })).toThrow(/tidak dikenal/)
  })

  it('menolak bila variabel target terpilih belum lengkap', () => {
    expect(() => pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'live', SUPABASE_VPS_SERVICE_ROLE_KEY: '' })).toThrow(/SUPABASE_VPS_SERVICE_ROLE_KEY/)
  })

  it('menolak variabel lama yang akan menimpa target pilihan', () => {
    expect(() => pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_APP_MODE: 'live', NUXT_PUBLIC_SUPABASE_URL: 'https://cloud.supabase.co' })).toThrow(/Hapus variabel itu/)
    expect(pilihTargetSupabase({ ...dasar, NUXT_PUBLIC_SUPABASE_URL: 'https://cloud.supabase.co' })).toMatchObject({ target: 'cloud' })
  })
})
