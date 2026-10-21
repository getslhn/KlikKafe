/** Satu entri katalog: judul dan deskripsi untuk UI, plus padanan status HTTP. */
export type MessageEntry = {
  title: string;
  description: string;
  http: number;
};

export const MESSAGES = {
  // Umum
  VALIDATION: {
    title: 'Input Tidak Valid',
    description: 'Periksa kembali isian Anda.',
    http: 400,
  },
  UNAUTHENTICATED: {
    title: 'Tidak Terautentikasi',
    description: 'Sesi tidak valid. Silakan masuk kembali.',
    http: 401,
  },
  INVALID_CREDENTIALS: {
    title: 'Gagal Masuk',
    description: 'Nomor HP atau password salah.',
    http: 401,
  },
  FORBIDDEN: {
    title: 'Akses Ditolak',
    description: 'Anda tidak memiliki akses untuk aksi ini.',
    http: 403,
  },
  NOT_FOUND: {
    title: 'Tidak Ditemukan',
    description: 'Data tidak ditemukan.',
    http: 404,
  },
  CONFLICT: {
    title: 'Terjadi Konflik',
    description: 'Data bertentangan dengan data yang sudah ada.',
    http: 409,
  },
  RATE_LIMITED: {
    title: 'Terlalu Banyak Percobaan',
    description: 'Silakan coba lagi beberapa saat lagi.',
    http: 429,
  },
  INTERNAL: {
    title: 'Terjadi Kesalahan',
    description: 'Terjadi kesalahan. Silakan coba lagi.',
    http: 500,
  },

  // Auth - Admin
  ADMIN_SIGNED_IN: {
    title: 'Berhasil Masuk',
    description: 'Selamat datang di dasbor admin.',
    http: 200,
  },
  ADMIN_SIGNED_OUT: {
    title: 'Berhasil Keluar',
    description: 'Anda telah keluar dari akun admin.',
    http: 200,
  },

  // Auth - Customer
  OTP_SENT: {
    title: 'Kode Terkirim',
    description: 'Kode verifikasi telah dikirim ke nomor HP Anda.',
    http: 200,
  },
  OTP_VERIFIED: {
    title: 'Berhasil Masuk',
    description: 'Selamat datang di KlikKafe.',
    http: 200,
  },
  OTP_INVALID: {
    title: 'Kode Tidak Valid',
    description: 'Kode verifikasi salah atau sudah kedaluwarsa.',
    http: 400,
  },
  OTP_EXPIRED: {
    title: 'Kode Kedaluwarsa',
    description: 'Kode verifikasi sudah kedaluwarsa. Minta kode baru.',
    http: 400,
  },
  OTP_MAX_ATTEMPTS: {
    title: 'Terlalu Banyak Percobaan',
    description: 'Anda telah melebihi batas percobaan. Minta kode baru.',
    http: 429,
  },
  CUSTOMER_SIGNED_OUT: {
    title: 'Berhasil Keluar',
    description: 'Anda telah keluar dari akun.',
    http: 200,
  },

  // Customer management (admin)
  CUSTOMER_CREATED: {
    title: 'Pelanggan Dibuat',
    description: 'Akun pelanggan berhasil dibuat.',
    http: 201,
  },
  CUSTOMER_UPDATED: {
    title: 'Pelanggan Diperbarui',
    description: 'Data pelanggan berhasil diperbarui.',
    http: 200,
  },
  CUSTOMER_DELETED: {
    title: 'Pelanggan Dihapus',
    description: 'Akun pelanggan berhasil dihapus.',
    http: 200,
  },
  PHONE_ALREADY_EXISTS: {
    title: 'Nomor HP Sudah Terdaftar',
    description: 'Nomor HP ini sudah digunakan pelanggan lain.',
    http: 409,
  },

  // Pesanan
  ORDER_CREATED: {
    title: 'Pesanan Diterima',
    description: 'Pesanan Anda sudah masuk ke dapur.',
    http: 201,
  },
  ORDER_STATUS_UPDATED: {
    title: 'Status Pesanan Diperbarui',
    description: 'Status pesanan berhasil diperbarui.',
    http: 200,
  },
  CART_EMPTY: {
    title: 'Keranjang Kosong',
    description: 'Keranjang masih kosong. Pilih menu dulu, ya.',
    http: 400,
  },

  // Booking
  BOOKING_CREATED: {
    title: 'Booking Diajukan',
    description: 'Permintaan booking Anda sudah tercatat.',
    http: 201,
  },
  BOOKING_STATUS_UPDATED: {
    title: 'Status Booking Diperbarui',
    description: 'Status booking berhasil diperbarui.',
    http: 200,
  },

  // Kelola katalog
  MENU_ITEM_SAVED: {
    title: 'Menu Disimpan',
    description: 'Data menu berhasil disimpan.',
    http: 200,
  },
  ITEM_AVAILABILITY_UPDATED: {
    title: 'Status Menu Diperbarui',
    description: 'Ketersediaan menu berhasil diperbarui.',
    http: 200,
  },
  TABLE_SAVED: {
    title: 'Meja Disimpan',
    description: 'Data meja berhasil disimpan.',
    http: 200,
  },
  TABLES_LOADED: {
    title: 'Meja Tersedia',
    description: 'Daftar meja tersedia berhasil dimuat.',
    http: 200,
  },
} as const satisfies Record<string, MessageEntry>;

export type MessageCode = keyof typeof MESSAGES;
