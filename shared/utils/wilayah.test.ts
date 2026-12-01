import { describe, expect, it } from 'vitest'
import { idWilayahValid, kondisiWilayah } from './wilayah'

describe('wilayah', () => {
  it('memvalidasi kode wilayah', () => {
    for (const id of ['14.71', '14.71.01', '14.71.01.1001']) expect(idWilayahValid(id)).toBe(true)
    for (const id of ['', '14', '14.71.%', 'abc', '14.71.01.10011', undefined, 5, '14.71,desa']) expect(idWilayahValid(id)).toBe(false)
  })
  it('memilih kondisi paling spesifik', () => {
    expect(kondisiWilayah({ kabupatenId: '14.71', kecamatanId: '14.71.01', desaId: '14.71.01.1001' })).toEqual({ eq: '14.71.01.1001' })
    expect(kondisiWilayah({ kabupatenId: '14.71', kecamatanId: '14.71.01' })).toEqual({ awalan: '14.71.01.' })
    expect(kondisiWilayah({ kabupatenId: '14.71' })).toEqual({ awalan: '14.71.' })
    expect(kondisiWilayah({})).toBeNull()
  })
})
