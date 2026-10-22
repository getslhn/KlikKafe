/**
 * Konstanta domain loyalitas poin KlikKafe.
 *
 * Berkas ini murni konstanta dan helper tampilan, sehingga aman dipakai
 * di server maupun client component.
 */

import type { PointTransactionType } from '@/@types/loyalty';

/**
 * Kode aktivitas yang memiliki aturan poin.
 *
 * Kode ini jadi kunci utama di tabel `point_rules`, sehingga admin bisa
 * mengubah nilai poin tanpa menyentuh source code.
 */
export const POINT_RULE_CODES = {
  /** Poin yang diberikan ketika pesanan pelanggan selesai. */
  orderCompleted: 'order_completed',
  /** Bonus poin ketika kartu stamp pelanggan menjadi penuh. */
  stampFull: 'stamp_full',
} as const;

export type PointRuleCode = (typeof POINT_RULE_CODES)[keyof typeof POINT_RULE_CODES];

/** Daftar seluruh kode aturan poin yang dikenal aplikasi. */
export const POINT_RULE_CODE_LIST: PointRuleCode[] = [
  POINT_RULE_CODES.orderCompleted,
  POINT_RULE_CODES.stampFull,
];

/** Label bawaan untuk setiap kode aturan poin. */
export const POINT_RULE_LABELS: Record<PointRuleCode, string> = {
  [POINT_RULE_CODES.orderCompleted]: 'Poin per pesanan selesai',
  [POINT_RULE_CODES.stampFull]: 'Bonus saat kartu stamp penuh',
};

/** Label tampilan untuk setiap jenis transaksi poin. */
export const POINT_TYPE_LABELS: Record<PointTransactionType, string> = {
  earn: 'Diperoleh',
  redeem: 'Ditukar',
  adjust: 'Penyesuaian',
};

/**
 * Memeriksa apakah sebuah kode termasuk aturan poin yang dikenal.
 *
 * @param code - kode aturan yang dicek.
 * @returns `true` bila kode dikenal.
 */
export const isPointRuleCode = (code: string): code is PointRuleCode =>
  (POINT_RULE_CODE_LIST as string[]).includes(code);
