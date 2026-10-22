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
    description: 'Data masuk atau password salah.',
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
  CUSTOMER_SIGNED_IN: {
    title: 'Berhasil Masuk',
    description: 'Selamat datang di KlikKafe.',
    http: 200,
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

  // Loyalitas poin
  POINTS_ADJUSTED: {
    title: 'Poin Diperbarui',
    description: 'Perubahan poin pelanggan berhasil dicatat.',
    http: 200,
  },
  POINT_RULE_UPDATED: {
    title: 'Aturan Poin Diperbarui',
    description: 'Nilai poin berhasil disimpan.',
    http: 200,
  },

  // Promo dan penukaran
  PROMO_SAVED: {
    title: 'Promo Disimpan',
    description: 'Data promo berhasil disimpan.',
    http: 200,
  },
  PROMO_REDEEMED: {
    title: 'Promo Ditukar',
    description: 'Promo berhasil ditukar dengan poin Anda.',
    http: 201,
  },
  PROMO_UNAVAILABLE: {
    title: 'Promo Tidak Tersedia',
    description: 'Promo ini sedang tidak aktif.',
    http: 400,
  },
  PROMO_OUT_OF_STOCK: {
    title: 'Stok Promo Habis',
    description: 'Stok promo sudah habis. Coba promo lain.',
    http: 400,
  },
  INSUFFICIENT_POINTS: {
    title: 'Poin Tidak Cukup',
    description: 'Poin Anda belum cukup untuk menukar promo ini.',
    http: 400,
  },
  REDEMPTION_STATUS_UPDATED: {
    title: 'Status Penukaran Diperbarui',
    description: 'Status penukaran promo berhasil diperbarui.',
    http: 200,
  },

  // Pengumuman, artikel, dan papan peringkat
  ANNOUNCEMENT_SAVED: {
    title: 'Pengumuman Disimpan',
    description: 'Pengumuman berhasil disimpan.',
    http: 200,
  },
  ANNOUNCEMENTS_READ: {
    title: 'Pengumuman Ditandai Dibaca',
    description: 'Pengumuman ditandai sudah dibaca.',
    http: 200,
  },
  ARTICLE_SAVED: {
    title: 'Artikel Disimpan',
    description: 'Artikel berhasil disimpan.',
    http: 200,
  },
  LEADERBOARD_UPDATED: {
    title: 'Papan Peringkat Diperbarui',
    description: 'Pengaturan papan peringkat berhasil disimpan.',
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
  TABLE_STATUS_UPDATED: {
    title: 'Status Meja Diperbarui',
    description: 'Status meja berhasil diperbarui.',
    http: 200,
  },
  TABLES_LOADED: {
    title: 'Meja Tersedia',
    description: 'Daftar meja tersedia berhasil dimuat.',
    http: 200,
  },
} as const satisfies Record<string, MessageEntry>;

export type MessageCode = keyof typeof MESSAGES;
