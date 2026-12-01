/** Konten halaman panduan penggunaan. Gambar ada di public/images/panduan, awalan d- (komputer) dan m- (HP). */
export type LangkahPanduan = {
  judul: string
  isi: string
  /** Nama dasar gambar tanpa awalan perangkat; kosong bila langkah tanpa gambar. */
  gambar?: string
}

export const PERANGKAT_PANDUAN = [
  { kunci: 'm', label: 'Tampilan HP' },
  { kunci: 'd', label: 'Tampilan Komputer' }
] as const

export const PANDUAN_MASYARAKAT: { id: string, judul: string, ringkas: string, langkah: LangkahPanduan[] }[] = [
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

export const PANDUAN_PETUGAS: { peran: string, judul: string, poin: string[] }[] = [
  {
    peran: 'Semua petugas',
    judul: 'Masuk dan keluar',
    poin: [
      'Buka halaman Login, isi username (tanpa email) dan password dari admin, lalu tekan Login.',
      'Tidak ada fitur lupa atau ganti password mandiri bagi UPT dan Kanwil. Hubungi admin untuk mengganti password.',
      'Gunakan menu akun di pojok untuk berganti tema terang/gelap dan keluar.'
    ]
  },
  {
    peran: 'UPT',
    judul: 'Menangani aduan dan kegiatan PIMPASA',
    poin: [
      'Dashboard menampilkan ringkasan aduan kantor Anda. Buka Laporan untuk melihat daftar, lalu pilih satu aduan untuk melihat detailnya.',
      'Ubah status aduan dan tulis keterangan. Keterangan dapat dilihat oleh pelapor, jadi gunakan bahasa yang sopan dan jelas. Perubahan tercatat sebagai Humas Imigrasi dengan nama kantor Anda.',
      'Buat laporan kegiatan PIMPASA di Desa Binaan: pilih desa, pilih petugas dari PIMPASA yang ditugaskan di desa itu, isi kegiatan, lalu unggah foto atau PDF sesuai batas ukuran.',
      'Kelola data pegawai dan profil kantor Anda dari menu yang tersedia.'
    ]
  },
  {
    peran: 'Kanwil',
    judul: 'Memantau UPT',
    poin: [
      'Dashboard menampilkan kondisi saat ini dan data pada periode yang dipilih, termasuk peringkat UPT dan pantauan aduan yang terlambat.',
      'Akun Kanwil bersifat memantau: dapat melihat seluruh aduan dan kegiatan tetapi tidak mengubah status aduan maupun data pengelolaan.'
    ]
  },
  {
    peran: 'Admin',
    judul: 'Pengelolaan sistem',
    poin: [
      'Mengelola desa binaan, penugasan PIMPASA, wilayah kerja UPT, FAQ, jenis kegiatan, dan pengaturan.',
      'Membuat akun, mengganti password, dan menonaktifkan akun petugas.',
      'Melihat log aktivitas dan status sistem. Saat validasi lokasi dimatikan, dashboard menampilkan banner merah.'
    ]
  }
]
