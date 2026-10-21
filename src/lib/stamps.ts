/**
 * Konstanta domain KlikKafe yang dipakai lintas fitur.
 */

/** Jumlah stamp yang perlu dikumpulkan untuk mendapat drinks gratis. */
export const STAMP_GOAL = 10;

/** Hadiah yang didapat saat kartu stamp penuh. */
export const STAMP_REWARD = '1 minuman gratis';

/**
 * Menghitung kemajuan kartu stamp dalam persen.
 *
 * @param stampCount - jumlah stamp yang sudah terkumpul.
 * @returns persentase kemajuan (0–100).
 */
export const stampProgress = (stampCount: number): number =>
  Math.min(100, Math.round((stampCount / STAMP_GOAL) * 100));
