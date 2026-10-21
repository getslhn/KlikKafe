/** Status penukaran promo oleh pelanggan. */
export type RedemptionStatus = 'pending' | 'fulfilled' | 'rejected';

/** Baris tabel `promos`. */
export type Promo = {
  id: string;
  name: string;
  description: string;
  points_cost: number;
  stock: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

/** Baris tabel `redemptions`. */
export type Redemption = {
  id: string;
  user_id: string;
  promo_id: string;
  promo_name: string;
  points_cost: number;
  status: RedemptionStatus;
  note: string;
  created_at: Date;
  updated_at: Date;
};

/** Penukaran promo beserta nama pelanggan, untuk daftar admin. */
export type RedemptionView = Redemption & {
  /** Nama pelanggan yang menukar promo. */
  customer_name: string;
};

/** Input hasil validasi untuk menyimpan promo oleh admin. */
export type PromoInput = {
  /** ID promo saat menyunting, `null` saat membuat baru. */
  id: string | null;
  /** Nama promo. */
  name: string;
  /** Keterangan singkat promo. */
  description: string;
  /** Biaya promo dalam poin. */
  pointsCost: number;
  /** Stok promo yang tersedia. */
  stock: number;
  /** Apakah promo aktif ditawarkan. */
  isActive: boolean;
};

/** Input hasil validasi untuk mengubah status penukaran. */
export type RedemptionStatusInput = {
  /** ID penukaran. */
  redemptionId: string;
  /** Status baru. */
  status: RedemptionStatus;
  /** Catatan admin (opsional). */
  note: string;
};
