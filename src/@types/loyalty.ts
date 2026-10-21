/** Jenis transaksi poin pada ledger pelanggan. */
export type PointTransactionType = 'earn' | 'redeem' | 'adjust';

/** Baris tabel `point_transactions`. */
export type PointTransaction = {
  id: string;
  user_id: string;
  type: PointTransactionType;
  points: number;
  description: string;
  order_id: string | null;
  promo_id: string | null;
  redemption_id: string | null;
  created_by: string | null;
  created_at: Date;
};

/** Baris tabel `point_rules`. */
export type PointRule = {
  id: string;
  code: string;
  label: string;
  points: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

/** Saldo poin seorang pelanggan. */
export type PointBalance = {
  /** ID pelanggan pemilik saldo. */
  user_id: string;
  /** Saldo poin (bisa negatif bila ada penarikan manual). */
  balance: number;
};

/** Poin manual dari admin untuk seorang pelanggan. */
export type AdjustPointsInput = {
  /** ID pelanggan penerima. */
  userId: string;
  /** Nilai poin; positif menambah, negatif mengurangi. */
  points: number;
  /** Alasan penambahan atau pengurangan poin. */
  description: string;
};

/** Pengubahan nilai poin pada aturan poin. */
export type PointRuleInput = {
  /** Kode aturan (contoh: `order_completed`). */
  code: string;
  /** Nilai poin baru untuk aktivitas tersebut. */
  points: number;
  /** Apakah aturan masih dipakai. */
  isActive: boolean;
};

/** Poin per transaksi yang siap ditampilkan di daftar. */
export type PointTransactionView = PointTransaction & {
  /** Nama pelanggan pemilik transaksi. */
  customer_name: string;
  /** Nomor pesanan terkait (bila ada). */
  order_number: string | null;
};

/** Satu baris peringkat pelanggan berdasarkan saldo poin. */
export type LeaderboardEntry = {
  /** ID pelanggan. */
  user_id: string;
  /** Nama pelanggan. */
  name: string;
  /** Saldo poin. */
  balance: number;
  /** Urutan peringkat (mulai dari 1). */
  rank: number;
};

/** Saldo poin seorang pelanggan pada daftar admin. */
export type CustomerPointBalance = {
  /** ID pelanggan. */
  user_id: string;
  /** Nama pelanggan. */
  name: string;
  /** Nomor HP pelanggan. */
  phone: string;
  /** Saldo poin. */
  balance: number;
};
