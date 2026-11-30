#!/usr/bin/env node
/**
 * Uji asap (smoke test) SAPA DESA terhadap aplikasi yang sudah dideploy.
 * Semua pengujian BERSIFAT BACA SAJA, kecuali bagian opsional "--kirim-aduan"
 * (mengirim SATU aduan sungguhan; aduan tidak bisa dihapus karena riwayat dikunci database).
 *
 * Persiapan (sekali):
 *   npm install --no-save playwright
 *   npx playwright install chromium
 *
 * Jalankan (password dibaca dari environment, JANGAN ditulis di berkas atau dikirim ke chat):
 *   UJI_BASE_URL=https://sapadesa.imigrasiriau.com \
 *   UJI_ADMIN_PASSWORD='...' UJI_KANWIL_PASSWORD='...' UJI_UPT_PASSWORD='...' \
 *   node scripts/uji-live.mjs
 *
 * Variabel lain (opsional): UJI_ADMIN_USER (admin), UJI_KANWIL_USER (kanwil_riau), UJI_UPT_USER (imigrasi_siak).
 * Bagian yang passwordnya tidak diisi akan dilewati. Tambah --kirim-aduan untuk uji kirim aduan nyata.
 */
import { chromium } from 'playwright'

const BASE = (process.env.UJI_BASE_URL ?? '').replace(/\/$/, '')
const KIRIM_ADUAN = process.argv.includes('--kirim-aduan')
if (!BASE) {
  console.error('Isi UJI_BASE_URL, misalnya UJI_BASE_URL=https://sapadesa.imigrasiriau.com')
  process.exit(2)
}

const akun = {
  admin: { user: process.env.UJI_ADMIN_USER ?? 'admin', password: process.env.UJI_ADMIN_PASSWORD },
  kanwil: { user: process.env.UJI_KANWIL_USER ?? 'kanwil_riau', password: process.env.UJI_KANWIL_PASSWORD },
  upt: { user: process.env.UJI_UPT_USER ?? 'imigrasi_siak', password: process.env.UJI_UPT_PASSWORD }
}

const hasil = []
const catat = (nama, ok, detail = '') => {
  hasil.push({ nama, ok, detail })
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama}${detail ? `  [${detail}]` : ''}`)
}
const lewati = (nama, alasan) => {
  hasil.push({ nama, ok: null, detail: alasan })
  console.log(`LEWAT  ${nama}  [${alasan}]`)
}
const bagian = judul => console.log(`\n=== ${judul} ===`)

async function cek(nama, fungsi) {
  try {
    const [ok, detail] = await fungsi()
    catat(nama, ok, detail)
  } catch (galat) {
    catat(nama, false, `galat: ${galat.message.split('\n')[0]}`)
  }
}

async function ambilJson(request, path, opsi = {}) {
  const res = await request.get(`${BASE}${path}`, { maxRedirects: 0, ...opsi })
  let json = null
  try { json = await res.json() } catch { /* bukan JSON */ }
  return { status: res.status(), json }
}

async function masuk(browser, { user, password }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const galatHalaman = []
  page.on('pageerror', e => galatHalaman.push(e.message))
  await page.goto(`${BASE}/masuk`, { waitUntil: 'networkidle' })
  await page.fill('#username', user)
  await page.fill('#password', password)
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL(/\/(kanwil|upt)(\/|$)/, { timeout: 25_000 })
  return { context, page, galatHalaman }
}

async function bukaHalaman(sesi, path) {
  const { page, galatHalaman } = sesi
  const sebelum = galatHalaman.length
  const res = await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle', timeout: 30_000 })
  await page.waitForTimeout(600)
  const akhir = new URL(page.url()).pathname
  const adaMain = await page.locator('main').count()
  const galatBaru = galatHalaman.length - sebelum
  const ok = (res?.status() ?? 0) < 400 && akhir === path && adaMain > 0 && galatBaru === 0
  return [ok, `status ${res?.status()}, akhir ${akhir}${galatBaru ? `, ${galatBaru} galat JS` : ''}`]
}

const browser = await chromium.launch()
console.log(`Menguji ${BASE}${KIRIM_ADUAN ? '  (MODE KIRIM ADUAN AKTIF)' : '  (baca saja)'}`)

// ---------------------------------------------------------------- Publik
bagian('Publik (tanpa login)')
{
  const context = await browser.newContext()
  const { request } = context
  for (const path of ['/', '/informasi', '/lapor', '/lacak', '/masuk']) {
    await cek(`halaman ${path} terbuka`, async () => {
      const res = await request.get(`${BASE}${path}`)
      return [res.status() === 200, `status ${res.status()}`]
    })
  }
  await cek('statistik publik: 18 desa binaan, 7 kantor, 12 kabupaten', async () => {
    const { status, json } = await ambilJson(request, '/api/publik/statistik')
    return [status === 200 && json?.desaBinaan === 18 && json?.kantor === 7 && json?.kabupaten === 12, JSON.stringify(json)]
  })
  await cek('FAQ publik tampil', async () => {
    const { status, json } = await ambilJson(request, '/api/publik/faq')
    const jumlah = Array.isArray(json) ? json.length : Array.isArray(json?.data) ? json.data.length : -1
    return [status === 200 && jumlah >= 1, `${jumlah} FAQ`]
  })
  await cek('wilayah publik: 12 kabupaten/kota', async () => {
    const { status, json } = await ambilJson(request, '/api/publik/wilayah')
    return [status === 200 && Array.isArray(json) && json.length === 12, `${Array.isArray(json) ? json.length : '-'} kabupaten`]
  })
  for (const path of ['/api/auth/me', '/api/kanwil/dashboard', '/api/kanwil/laporan', '/api/upt/dashboard', '/api/admin/akun']) {
    await cek(`${path} tanpa login ditolak`, async () => {
      const { status } = await ambilJson(request, path)
      return [status === 401 || status === 403, `status ${status}`]
    })
  }
  await context.close()
}

// ---------------------------------------------------------------- Admin
let validasiLokasiAktif = null
bagian('Admin')
if (!akun.admin.password) {
  lewati('seluruh uji admin', 'UJI_ADMIN_PASSWORD tidak diisi')
} else {
  try {
    const sesi = await masuk(browser, akun.admin)
    const { request } = sesi.context
    catat('login admin berhasil', true)
    await cek('peran admin', async () => {
      const { json } = await ambilJson(request, '/api/auth/me')
      return [json?.peran === 'admin', `peran ${json?.peran}`]
    })
    await cek('validasi lokasi AKTIF (wajib true di live)', async () => {
      const { status, json } = await ambilJson(request, '/api/admin/status')
      validasiLokasiAktif = json?.validasi_lokasi_aktif ?? null
      return [status === 200 && json?.validasi_lokasi_aktif === true, `validasi_lokasi_aktif=${json?.validasi_lokasi_aktif}`]
    })
    await cek('akun: 9 total (1 admin, 1 Kanwil, 7 UPT), tidak ada yang nonaktif', async () => {
      const { json } = await ambilJson(request, '/api/admin/akun')
      const daftar = json?.akun ?? []
      const per = p => daftar.filter(a => a.peran === p).length
      const nonaktif = daftar.filter(a => !a.aktif).length
      return [daftar.length === 9 && per('admin') === 1 && per('kanwil') === 1 && per('upt') === 7 && nonaktif === 0,
        `total ${daftar.length}, admin ${per('admin')}, kanwil ${per('kanwil')}, upt ${per('upt')}, nonaktif ${nonaktif}`]
    })
    await cek('dashboard Kanwil: 18 desa binaan, 7 kantor di tabel per UPT', async () => {
      const { status, json } = await ambilJson(request, '/api/kanwil/dashboard')
      return [status === 200 && json?.ringkasan?.desa_binaan === 18 && json?.perUpt?.length === 7,
        `desa_binaan ${json?.ringkasan?.desa_binaan}, perUpt ${json?.perUpt?.length}`]
    })
    await cek('desa binaan: 18 desa DBI', async () => {
      const { status, json } = await ambilJson(request, '/api/kanwil/desa-binaan')
      const jumlah = Array.isArray(json) ? json.length : -1
      return [status === 200 && jumlah === 18, `${jumlah} desa DBI`]
    })
    await cek('penugasan PIMPASA: 24 aktif', async () => {
      const { status, json } = await ambilJson(request, '/api/kanwil/penugasan?aktif=true')
      return [status === 200 && json?.data?.length === 24, `${json?.data?.length} penugasan aktif`]
    })
    for (const path of ['/kanwil', '/kanwil/laporan', '/kanwil/kegiatan', '/kanwil/pantauan', '/kanwil/peringkat',
      '/kanwil/desa-binaan', '/kanwil/penugasan', '/kanwil/wilayah-kerja', '/kanwil/faq', '/kanwil/pengaturan',
      '/admin/status', '/admin/akun']) {
      await cek(`halaman ${path} terbuka (admin)`, () => bukaHalaman(sesi, path))
    }
    await cek('sidebar admin memuat menu Pengelolaan dan Akun', async () => {
      await sesi.page.goto(`${BASE}/kanwil`, { waitUntil: 'networkidle' })
      const teks = await sesi.page.locator('[data-sidebar=menu-button]').allInnerTexts()
      const semua = teks.join(' | ')
      return [['Desa Binaan', 'Penugasan PIMPASA', 'Wilayah Kerja', 'FAQ', 'Pengaturan', 'Akun'].every(t => semua.includes(t)), 'menu lengkap']
    })
    await sesi.context.close()
  } catch (galat) {
    catat('login admin berhasil', false, galat.message.split('\n')[0])
  }
}

// ---------------------------------------------------------------- Kanwil
bagian('Kanwil (hanya memantau)')
if (!akun.kanwil.password) {
  lewati('seluruh uji Kanwil', 'UJI_KANWIL_PASSWORD tidak diisi')
} else {
  try {
    const sesi = await masuk(browser, akun.kanwil)
    const { request } = sesi.context
    catat('login Kanwil berhasil', true)
    await cek('peran kanwil', async () => {
      const { json } = await ambilJson(request, '/api/auth/me')
      return [json?.peran === 'kanwil', `peran ${json?.peran}`]
    })
    for (const path of ['/kanwil', '/kanwil/laporan', '/kanwil/kegiatan', '/kanwil/pantauan', '/kanwil/peringkat']) {
      await cek(`halaman ${path} terbuka (Kanwil)`, () => bukaHalaman(sesi, path))
    }
    await cek('sidebar Kanwil TIDAK memuat menu Pengelolaan', async () => {
      await sesi.page.goto(`${BASE}/kanwil`, { waitUntil: 'networkidle' })
      const semua = (await sesi.page.locator('[data-sidebar=menu-button]').allInnerTexts()).join(' | ')
      const terlarang = ['Desa Binaan', 'Penugasan PIMPASA', 'Wilayah Kerja', 'FAQ', 'Pengaturan', 'Akun'].filter(t => semua.includes(t))
      return [terlarang.length === 0, terlarang.length ? `masih tampil: ${terlarang.join(', ')}` : 'bersih']
    })
    for (const path of ['/kanwil/faq', '/kanwil/pengaturan', '/kanwil/desa-binaan', '/kanwil/penugasan', '/kanwil/wilayah-kerja', '/admin/akun']) {
      await cek(`rute ${path} dialihkan untuk Kanwil`, async () => {
        await sesi.page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' })
        const akhir = new URL(sesi.page.url()).pathname
        return [akhir !== path, `berakhir di ${akhir}`]
      })
    }
    for (const path of ['/api/kanwil/faq', '/api/kanwil/pengaturan', '/api/kanwil/desa-binaan', '/api/kanwil/penugasan', '/api/kanwil/wilayah-kerja', '/api/admin/akun', '/api/admin/status']) {
      await cek(`${path} ditolak untuk Kanwil`, async () => {
        const { status } = await ambilJson(request, path)
        return [status === 403, `status ${status}`]
      })
    }
    await cek('ganti password ditolak untuk Kanwil (tidak mengubah apa pun)', async () => {
      const res = await request.patch(`${BASE}/api/auth/password`, { data: { passwordSaatIni: 'x', passwordBaru: 'y' } })
      return [res.status() === 403, `status ${res.status()}`]
    })
    await sesi.context.close()
  } catch (galat) {
    catat('login Kanwil berhasil', false, galat.message.split('\n')[0])
  }
}

// ---------------------------------------------------------------- UPT
bagian(`UPT (${akun.upt.user})`)
if (!akun.upt.password) {
  lewati('seluruh uji UPT', 'UJI_UPT_PASSWORD tidak diisi')
} else {
  try {
    const sesi = await masuk(browser, akun.upt)
    const { request } = sesi.context
    catat('login UPT berhasil', true)
    await cek('peran upt dan punya kantor', async () => {
      const { json } = await ambilJson(request, '/api/auth/me')
      return [json?.peran === 'upt' && !!json?.kantor_id, `peran ${json?.peran}`]
    })
    await cek('profil kantor memuat PIMPASA bertugas', async () => {
      const { status, json } = await ambilJson(request, '/api/upt/profil')
      return [status === 200 && (json?.pimpasa?.length ?? 0) >= 1, `${json?.pimpasa?.length} penugasan, kantor ${json?.kantor?.nama_singkat}`]
    })
    await cek('dashboard UPT termuat', async () => {
      const { status, json } = await ambilJson(request, '/api/upt/dashboard')
      return [status === 200 && json?.ringkasan !== undefined, `status ${status}`]
    })
    for (const path of ['/upt', '/upt/laporan', '/upt/kegiatan', '/upt/pegawai', '/upt/profil']) {
      await cek(`halaman ${path} terbuka (UPT)`, () => bukaHalaman(sesi, path))
    }
    await cek('sidebar UPT: tanpa menu Kanwil/Admin dan tanpa peringkat', async () => {
      await sesi.page.goto(`${BASE}/upt`, { waitUntil: 'networkidle' })
      const semua = (await sesi.page.locator('[data-sidebar=menu-button]').allInnerTexts()).join(' | ')
      const terlarang = ['Peringkat', 'Pantauan', 'Desa Binaan', 'Penugasan PIMPASA', 'FAQ', 'Pengaturan', 'Akun'].filter(t => semua.includes(t))
      return [terlarang.length === 0, terlarang.length ? `masih tampil: ${terlarang.join(', ')}` : 'bersih']
    })
    for (const path of ['/api/kanwil/dashboard', '/api/kanwil/laporan', '/api/kanwil/faq', '/api/admin/akun', '/api/admin/status']) {
      await cek(`${path} ditolak untuk UPT`, async () => {
        const { status } = await ambilJson(request, path)
        return [status === 403, `status ${status}`]
      })
    }
    await cek('rute /kanwil dan /admin/akun dialihkan untuk UPT', async () => {
      await sesi.page.goto(`${BASE}/kanwil`, { waitUntil: 'networkidle' })
      const a = new URL(sesi.page.url()).pathname
      await sesi.page.goto(`${BASE}/admin/akun`, { waitUntil: 'networkidle' })
      const b = new URL(sesi.page.url()).pathname
      return [a === '/upt' && b === '/upt', `/kanwil -> ${a}, /admin/akun -> ${b}`]
    })
    await cek('ganti password ditolak untuk UPT (tidak mengubah apa pun)', async () => {
      const res = await request.patch(`${BASE}/api/auth/password`, { data: { passwordSaatIni: 'x', passwordBaru: 'y' } })
      return [res.status() === 403, `status ${res.status()}`]
    })
    await sesi.context.close()
  } catch (galat) {
    catat('login UPT berhasil', false, galat.message.split('\n')[0])
  }
}

// ---------------------------------------------------------------- Pengaman lokasi + aduan
bagian('Aduan masyarakat')
{
  const context = await browser.newContext()
  const { request } = context
  const badan = (lintang, bujur) => ({
    nama_pelapor: 'UJI OTOMATIS',
    alamat_pelapor: 'Pengujian otomatis, abaikan',
    desa_kelurahan_id: '14.72.04.1003',
    jenis_terlapor: 'wni',
    isi_laporan: 'Ini pengujian otomatis sistem SAPA DESA, mohon diabaikan.',
    lintang: String(lintang),
    bujur: String(bujur)
  })
  if (validasiLokasiAktif === true) {
    await cek('aduan dari luar Riau (Jakarta) DITOLAK', async () => {
      const res = await request.post(`${BASE}/api/publik/laporan`, { multipart: badan(-6.2, 106.8) })
      return [res.status() >= 400 && res.status() < 500, `status ${res.status()}`]
    })
  } else {
    lewati('aduan dari luar Riau ditolak', 'dilewati: status validasi lokasi tidak terkonfirmasi aktif (agar tidak membuat aduan)')
  }
  if (KIRIM_ADUAN && validasiLokasiAktif === true) {
    let kode = ''
    await cek('kirim satu aduan dari Dumai: kode berawalan huruf D (PERMANEN)', async () => {
      const res = await request.post(`${BASE}/api/publik/laporan`, { multipart: badan(1.6671, 101.4474) })
      const json = await res.json().catch(() => ({}))
      kode = json?.kode_pelacakan ?? ''
      return [res.ok() && /^D[A-Z]{2}\d{3}$/.test(kode), `status ${res.status()}, kode ${kode || '-'}`]
    })
    if (kode) {
      await cek('lacak aduan memakai kode tersebut', async () => {
        const res = await request.post(`${BASE}/api/publik/laporan/lacak`, { data: { kode_pelacakan: kode } })
        const json = await res.json().catch(() => ({}))
        return [res.ok() && json?.status === 'diterima', `status ${res.status()}, status aduan ${json?.status}`]
      })
    }
  } else if (KIRIM_ADUAN) {
    lewati('kirim aduan nyata', 'dibatalkan: validasi lokasi tidak terkonfirmasi aktif')
  } else {
    lewati('kirim aduan nyata', 'tambahkan --kirim-aduan untuk menjalankannya (aduan tidak bisa dihapus)')
  }
  await context.close()
}

await browser.close()

// ---------------------------------------------------------------- Ringkasan
const lulus = hasil.filter(h => h.ok === true).length
const gagal = hasil.filter(h => h.ok === false)
const lewat = hasil.filter(h => h.ok === null).length
console.log(`\n==== RINGKASAN: ${lulus} lulus, ${gagal.length} gagal, ${lewat} dilewati ====`)
for (const g of gagal) console.log(`  GAGAL: ${g.nama}  [${g.detail}]`)
process.exit(gagal.length ? 1 : 0)
