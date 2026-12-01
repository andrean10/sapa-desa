/** Konten halaman panduan penggunaan. Gambar ada di public/images/panduan, awalan d- (komputer) dan m- (HP). */
export type LangkahPanduan = {
  judul: string
  isi: string
  /** Nama dasar gambar tanpa awalan perangkat; kosong bila langkah tanpa gambar. */
  gambar?: string
}

/** Gambar masyarakat bersifat publik; gambar petugas dilayani endpoint server yang memeriksa peran. */
export function alamatGambarPanduan(gambar: string, perangkat: 'm' | 'd', petugas = false): string {
  return petugas ? `/api/panduan/gambar/${perangkat}-${gambar}` : `/images/panduan/${perangkat}-${gambar}.webp`
}

export const PERANGKAT_PANDUAN = [
  { kunci: 'm', label: 'Tampilan HP' },
  { kunci: 'd', label: 'Tampilan Komputer' }
] as const

export type TopikPanduan = { id: string, judul: string, ringkas: string, langkah: LangkahPanduan[] }

export const PANDUAN_MASYARAKAT: TopikPanduan[] = [
  {
    id: 'kirim-aduan',
    judul: 'Mengirim aduan',
    ringkas: 'Tanpa akun. Cukup HP atau komputer yang terhubung internet dan lokasi (GPS) aktif.',
    langkah: [
      { judul: 'Aktifkan lokasi', isi: 'Buka menu Aduan Masyarakat. Akan muncul kotak "Aktifkan lokasi perangkat". Tekan Izinkan Lokasi, lalu pilih Izinkan saat peramban meminta izin. Formulir baru bisa diisi setelah lokasi terdeteksi, karena aduan hanya diterima dari wilayah Provinsi Riau. Bila GPS atau izin lokasi mati, hidupkan dulu lalu coba lagi.', gambar: 'lapor-1-lokasi' },
      { judul: 'Isi data aduan', isi: 'Isi nama lengkap, lalu pilih Kabupaten/Kota, Kecamatan, dan Desa/Kelurahan secara berurutan. Aduan otomatis diteruskan ke kantor imigrasi yang membawahi wilayah tersebut.', gambar: 'lapor-2-isian' },
      { judul: 'Tulis aduan dan kirim', isi: 'Pilih jenis terlapor (WNA atau WNI), tulis alamat serta isi aduan sejelas mungkin, tambahkan foto bila ada, lalu tekan Kirim.', gambar: 'lapor-3-kirim' },
      { judul: 'Simpan kode aduan', isi: 'Setelah terkirim, layar menampilkan kode aduan (3 huruf dan 3 angka, contoh PZA512). Catat atau tangkap layar kode ini untuk memantau perkembangan aduan.', gambar: 'lapor-4-kode' }
    ]
  },
  {
    id: 'cek-aduan',
    judul: 'Memantau status aduan',
    ringkas: 'Gunakan kode aduan kapan saja untuk melihat perkembangan penanganannya.',
    langkah: [
      { judul: 'Masukkan kode aduan', isi: 'Buka menu Cek Aduan, ketik kode aduan (3 huruf dan 3 angka), lalu tekan Cek Status.', gambar: 'lacak-1-form' },
      { judul: 'Aduan baru diterima', isi: 'Segera setelah dikirim, status aduan adalah Diterima. Artinya aduan sudah masuk ke kantor imigrasi yang berwenang dan menunggu diperiksa petugas.', gambar: 'lacak-2-diterima' },
      { judul: 'Aduan sedang ditangani', isi: 'Riwayat aduan bertambah setiap kali petugas mengubah status, lengkap dengan waktu dan keterangan yang dapat dibaca pelapor. Status Ditindaklanjuti berarti aduan sedang ditangani.', gambar: 'lacak-2-ditindaklanjuti' },
      { judul: 'Aduan selesai', isi: 'Bila penanganan sudah selesai, seluruh tahap pada bilah progres berwarna hijau dan keterangan akhir dari petugas ditampilkan di riwayat. Aduan yang tidak dapat diproses berstatus Ditolak disertai keterangannya.', gambar: 'lacak-2-selesai' }
    ]
  },
  {
    id: 'informasi',
    judul: 'Membaca informasi keimigrasian',
    ringkas: 'Jawaban atas pertanyaan yang sering diajukan, dibaca sebelum atau sesudah mengadu.',
    langkah: [
      { judul: 'Buka menu Informasi', isi: 'Ketuk pertanyaan untuk membaca jawabannya, ketuk lagi untuk menutup. Bila daftarnya panjang, gunakan kolom pencarian di atas daftar.', gambar: 'informasi-1-faq' }
    ]
  }
]

const LANGKAH_LOGIN: LangkahPanduan = { judul: 'Isi username dan kata sandi', isi: 'Buka halaman Login, isi username (tanpa email) dan kata sandi yang diberikan admin, lalu tekan Masuk.', gambar: 'login' }

export const PANDUAN_UPT: TopikPanduan[] = [
  { id: 'upt-login', judul: 'Masuk ke akun', ringkas: 'Satu akun dipakai bersama oleh petugas satu kantor.', langkah: [LANGKAH_LOGIN] },
  {
    id: 'upt-kegiatan',
    judul: 'Membuat laporan kegiatan PIMPASA',
    ringkas: 'Dibuat setelah kegiatan di Desa Binaan Imigrasi selesai dilakukan.',
    langkah: [
      { judul: 'Buka daftar laporan kegiatan', isi: 'Menu Laporan Kegiatan memuat kegiatan yang sudah dilaporkan kantor Anda. Tekan tombol tambah untuk membuat laporan baru, atau Lihat untuk membaca detail kegiatan.', gambar: 'upt-5-kegiatan-daftar' },
      { judul: 'Isi informasi kegiatan', isi: 'Pilih desa binaan, tanggal, dan jenis kegiatan. Petugas PIMPASA dipilih hanya dari petugas yang ditugaskan di desa tersebut. Isi jumlah peserta, dan petugas pengganti bila PIMPASA berhalangan.', gambar: 'upt-4-kegiatan-baru' },
      { judul: 'Tulis hasil dan unggah dokumentasi', isi: 'Tulis uraian, hasil, dan tindak lanjut (minimal 10 karakter). Unggah maksimal 3 foto kegiatan dan satu laporan PDF bila ada, lalu tekan Simpan laporan.', gambar: 'upt-6-kegiatan-lampiran' },
      { judul: 'Lihat detail kegiatan', isi: 'Setelah tersimpan, tekan Lihat di daftar untuk membuka detail: uraian, ringkasan, petugas, serta foto dan PDF dokumentasi (ketuk foto untuk memperbesar). Dari halaman ini Anda bisa memilih Ubah laporan, atau Hapus selama masih dalam batas waktu yang ditampilkan.', gambar: 'upt-7-kegiatan-detail' }
    ]
  },
  {
    id: 'upt-aduan',
    judul: 'Merespons aduan masyarakat',
    ringkas: 'Aduan yang masuk otomatis ditujukan ke kantor yang membawahi wilayahnya. Anda hanya melihat aduan kantor sendiri.',
    langkah: [
      { judul: 'Lihat ringkasan di dashboard', isi: 'Dashboard menampilkan jumlah aduan yang menunggu, sedang ditangani, dan terlambat, serta ringkasan kegiatan PIMPASA kantor Anda.', gambar: 'upt-1-dashboard' },
      { judul: 'Buka daftar laporan', isi: 'Menu Laporan Masyarakat memuat semua aduan untuk wilayah kantor Anda. Gunakan filter status dan pencarian, lalu pilih satu aduan untuk melihat detailnya.', gambar: 'upt-2-laporan' },
      { judul: 'Ubah status aduan', isi: 'Di halaman detail, pilih status berikutnya dan tulis keterangan bila perlu, lalu tekan Simpan status. Keterangan dapat dibaca pelapor, jadi gunakan bahasa yang sopan dan jangan menulis identitas orang asing. Perubahan tercatat otomatis sebagai Humas Imigrasi dengan nama kantor Anda.', gambar: 'upt-3-detail' },
      { judul: 'Periksa riwayat status', isi: 'Setiap perubahan status tersimpan di bagian Riwayat status lengkap dengan waktu dan keterangannya, sama seperti yang dilihat pelapor saat mengecek kode aduan.', gambar: 'upt-3b-riwayat' }
    ]
  }
]

export const PANDUAN_KANWIL: TopikPanduan[] = [
  { id: 'kanwil-login', judul: 'Masuk ke akun', ringkas: 'Akun Kanwil bersifat memantau: dapat melihat seluruh data tetapi tidak mengubah status aduan.', langkah: [LANGKAH_LOGIN] },
  {
    id: 'kanwil-kegiatan',
    judul: 'Memantau laporan kegiatan PIMPASA',
    ringkas: 'Lihat kegiatan yang dilaporkan UPT di desa binaan, lengkap dengan dokumentasinya.',
    langkah: [
      { judul: 'Buka daftar laporan kegiatan', isi: 'Menu Laporan Kegiatan memuat kegiatan dari semua UPT. Saring berdasarkan kantor, desa, atau periode, lalu pilih satu kegiatan.', gambar: 'kanwil-6-kegiatan-daftar' },
      { judul: 'Baca detail kegiatan', isi: 'Halaman detail menampilkan jenis dan tanggal kegiatan, uraian hasil dan tindak lanjut, UPT, desa binaan, petugas PIMPASA (serta petugas pengganti bila ada), dan jumlah peserta.', gambar: 'kanwil-7-kegiatan-detail' },
      { judul: 'Lihat foto dan PDF dokumentasi', isi: 'Foto kegiatan muncul di bagian Lampiran. Ketuk foto untuk memperbesar, lalu geser untuk melihat foto berikutnya. Bila UPT mengunggah laporan PDF, tombol Buka PDF laporan tersedia di bagian yang sama.', gambar: 'kanwil-8-kegiatan-foto' }
    ]
  },
  {
    id: 'kanwil-aduan',
    judul: 'Memantau aduan masyarakat',
    ringkas: 'Pantau penanganan aduan di seluruh UPT Riau.',
    langkah: [
      { judul: 'Pantau ringkasan wilayah', isi: 'Dashboard menampilkan kondisi saat ini (belum ditanggapi, terlambat, sedang ditangani, PIMPASA aktif, desa binaan) dan angka pada periode yang dipilih. Pilih periode di kanan atas. Klik baris UPT atau gunakan Lihat sebagai UPT untuk membuka dashboard kantor tertentu.', gambar: 'kanwil-1-dashboard' },
      { judul: 'Lihat peringkat UPT', isi: 'Menu Peringkat membandingkan UPT berdasarkan kegiatan dan respons aduan, serta kecamatan dan desa yang paling sering dilaporkan. Peringkat hanya tampil untuk Kanwil dan admin.', gambar: 'kanwil-2-peringkat' },
      { judul: 'Periksa pantauan aduan terlambat', isi: 'Menu Pantauan menampilkan aduan yang belum ditangani melewati batas waktu, beserta kantor yang bertanggung jawab.', gambar: 'kanwil-3-pantauan' },
      { judul: 'Telusuri daftar laporan', isi: 'Menu Laporan Masyarakat memuat aduan dari semua UPT. Saring berdasarkan kantor, status, atau penanda belum dibaca UPT.', gambar: 'kanwil-4-laporan' },
      { judul: 'Baca detail dan riwayat aduan', isi: 'Halaman detail menampilkan isi aduan, lokasi, penanda sudah atau belum dibaca UPT, dan riwayat status lengkap dengan keterangan petugas.', gambar: 'kanwil-5-laporan-detail' }
    ]
  }
]
