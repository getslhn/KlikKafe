/** Baris tabel `users`. Nama field mengikuti nama kolom (snake_case). */
export type UserData = {
  id: string;
  phone: string;
  name: string;
  password_hash: string;
  role: 'admin' | 'customer';
  /** Username untuk login admin (boleh `null`). */
  username: string | null;
  /** Email untuk login admin (boleh `null`). */
  email: string | null;
  stamp_count: number;
  created_at: Date;
  updated_at: Date;
};

/** Input hasil validasi untuk membuat pelanggan (oleh admin). */
export type CreateCustomerInput = {
  phone: string;
  name: string;
  password: string;
};

/** Input hasil validasi untuk login admin (username/email + password). */
export type AdminSignInInput = {
  /** Username atau email admin. */
  identifier: string;
  password: string;
};

/** Input hasil validasi untuk login pelanggan (nomor HP + password). */
export type CustomerSignInInput = {
  phone: string;
  password: string;
};

/** Kunci urutan yang boleh dikirim client untuk daftar pelanggan. */
export type CustomerSortKey = 'created_at' | 'name' | 'phone';

/** Data profil pelanggan yang aman ditampilkan ke pemiliknya. */
export type CustomerProfile = {
  /** ID pelanggan. */
  id: string;
  /** Nama lengkap pelanggan. */
  name: string;
  /** Nomor HP pelanggan. */
  phone: string;
  /** Jumlah stamp yang sudah terkumpul. */
  stamp_count: number;
  /** Tanggal pelanggan pertama kali terdaftar. */
  created_at: Date;
};
