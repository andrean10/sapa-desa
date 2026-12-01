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

export const PANDUAN_PETUGAS: { id: string, judul: string, ringkas: string, langkah: LangkahPanduan[] }[] = [
  {
    id: 'login',
    judul: 'Masuk ke akun petugas',
    ringkas: 'Berlaku untuk UPT, Kanwil, dan admin. Akun dibuat oleh admin.',
    langkah: [
      { judul: 'Isi username dan kata sandi', isi: 'Buka halaman Login, isi username (tanpa email) dan kata sandi dari admin, lalu tekan Masuk. Akun UPT dipakai bersama satu kantor, jadi tidak ada pemilihan petugas saat masuk. Tidak ada fitur lupa atau ganti kata sandi mandiri; hubungi admin bila perlu mengganti.', gambar: 'login' }
    ]
  },
  {
    id: 'upt',
    judul: 'Petugas UPT: menangani aduan dan kegiatan PIMPASA',
    ringkas: 'Hanya menampilkan data kantor Anda sendiri.',
    langkah: [
      { judul: 'Lihat ringkasan di dashboard', isi: 'Dashboard menampilkan jumlah aduan yang menunggu, sedang ditangani, dan terlambat, serta kegiatan PIMPASA di desa binaan kantor Anda.', gambar: 'upt-1-dashboard' },
      { judul: 'Buka daftar laporan', isi: 'Menu Laporan Masyarakat memuat semua aduan untuk wilayah kantor Anda. Gunakan filter status dan pencarian, lalu pilih satu aduan untuk melihat detailnya.', gambar: 'upt-2-laporan' },
      { judul: 'Ubah status aduan', isi: 'Di halaman detail, pilih status berikutnya dan tulis keterangan bila perlu, lalu tekan Simpan status. Keterangan dapat dibaca pelapor, jadi gunakan bahasa yang sopan dan jangan menulis identitas orang asing. Perubahan tercatat otomatis sebagai Humas Imigrasi dengan nama kantor Anda.', gambar: 'upt-3-detail' },
      { judul: 'Buat laporan kegiatan PIMPASA', isi: 'Di menu Laporan Kegiatan, tekan tombol tambah. Pilih desa binaan, tanggal, dan jenis kegiatan, lalu pilih petugas PIMPASA yang ditugaskan di desa itu. Lengkapi uraian, unggah foto atau PDF sesuai batas ukuran, lalu simpan.', gambar: 'upt-4-kegiatan-baru' }
    ]
  },
  {
    id: 'kanwil',
    judul: 'Kanwil: memantau UPT',
    ringkas: 'Akun Kanwil bersifat memantau. Mengubah status aduan dan data pengelolaan dilakukan admin.',
    langkah: [
      { judul: 'Pantau ringkasan wilayah', isi: 'Dashboard menampilkan kondisi saat ini (belum ditanggapi, terlambat, sedang ditangani, PIMPASA aktif, desa binaan) dan angka pada periode yang dipilih. Pilih periode di kanan atas, dan klik baris UPT untuk membuka dashboard kantor tersebut.', gambar: 'kanwil-1-dashboard' },
      { judul: 'Lihat peringkat UPT', isi: 'Menu Peringkat membandingkan kinerja antar-UPT. Peringkat hanya tampil untuk Kanwil dan admin.', gambar: 'kanwil-2-peringkat' },
      { judul: 'Periksa pantauan aduan terlambat', isi: 'Menu Pantauan menampilkan aduan yang belum ditangani melewati batas waktu, beserta kantor yang bertanggung jawab.', gambar: 'kanwil-3-pantauan' }
    ]
  },
  {
    id: 'admin',
    judul: 'Admin: pengelolaan sistem',
    ringkas: 'Admin memiliki semua hak Kanwil ditambah pengelolaan data dan akun.',
    langkah: [
      { judul: 'Kelola akun petugas', isi: 'Di menu Akun, admin membuat akun baru, mengganti kata sandi, dan menonaktifkan akun petugas yang tidak lagi bertugas.', gambar: 'admin-1-akun' },
      { judul: 'Kelola desa binaan', isi: 'Menu Desa Binaan mengatur desa yang ditetapkan sebagai desa binaan imigrasi. Admin juga mengatur penugasan PIMPASA, wilayah kerja UPT, FAQ, jenis kegiatan, dan pengaturan, serta dapat melihat log aktivitas dan status sistem.', gambar: 'admin-2-desa-binaan' }
    ]
  }
]
