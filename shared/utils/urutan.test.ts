import { describe, expect, it } from 'vitest'
import { lainnyaTerakhir, urutkanHasilNama, urutkanNamaLainnyaTerakhir } from './urutan'

const nama = (item: { nama: string }) => item.nama

describe('urutan "Lainnya"', () => {
  it('abjad lalu Lainnya paling bawah', () => {
    const hasil = urutkanNamaLainnyaTerakhir([{ nama: 'Pemantauan Wilayah' }, { nama: 'Lainnya' }, { nama: 'Koordinasi' }, { nama: 'Bakti Sosial' }], nama)
    expect(hasil.map(nama)).toEqual(['Bakti Sosial', 'Koordinasi', 'Pemantauan Wilayah', 'Lainnya'])
  })
  it('mengenali variasi penulisan', () => {
    const hasil = urutkanNamaLainnyaTerakhir([{ nama: 'lain-lain' }, { nama: 'Aaa' }, { nama: 'LAINNYA' }], nama)
    expect(hasil.map(nama)).toEqual(['Aaa', 'lain-lain', 'LAINNYA'])
  })
  it('tidak memindahkan nama yang hanya mengandung kata lain', () => {
    expect(urutkanNamaLainnyaTerakhir([{ nama: 'Kegiatan lainnya desa' }, { nama: 'Bakti' }], nama).map(nama)).toEqual(['Bakti', 'Kegiatan lainnya desa'])
  })
  it('lainnyaTerakhir mempertahankan urutan jumlah', () => {
    const hasil = lainnyaTerakhir([{ jenis: 'Lainnya', jumlah: 50 }, { jenis: 'B', jumlah: 9 }, { jenis: 'A', jumlah: 3 }], item => item.jenis)
    expect(hasil.map(item => item.jenis)).toEqual(['B', 'A', 'Lainnya'])
  })
  it('hasil query tanpa data tidak diubah', () => {
    expect(urutkanHasilNama({ data: null, error: 'x' })).toEqual({ data: null, error: 'x' })
  })
})
