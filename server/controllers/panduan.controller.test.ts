import { describe, expect, it } from 'vitest'
import { aksesGambarPanduan } from './panduan.controller'

describe('aksesGambarPanduan', () => {
  it('UPT hanya boleh gambar UPT dan login', () => {
    expect(aksesGambarPanduan('d-upt-1-dashboard', 'upt')).toBe('ok')
    expect(aksesGambarPanduan('m-login', 'upt')).toBe('ok')
    expect(aksesGambarPanduan('d-kanwil-2-peringkat', 'upt')).toBe('dilarang')
  })
  it('Kanwil hanya boleh gambar Kanwil dan login', () => {
    expect(aksesGambarPanduan('d-kanwil-2-peringkat', 'kanwil')).toBe('ok')
    expect(aksesGambarPanduan('m-upt-3-detail', 'kanwil')).toBe('dilarang')
  })
  it('admin boleh semuanya', () => {
    expect(aksesGambarPanduan('d-upt-1-dashboard', 'admin')).toBe('ok')
    expect(aksesGambarPanduan('d-kanwil-1-dashboard', 'admin')).toBe('ok')
  })
  it('nama tidak valid ditolak (termasuk traversal)', () => {
    for (const nama of ['../../.env', 'x-login', 'd-upt-../kanwil-1', 'd-lacak-1-form', '']) expect(aksesGambarPanduan(nama, 'admin')).toBe('tidak-ada')
  })
})
