import 'server-only';

import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

import { env } from '@/config/env';

/** Panjang kode OTP. */
const OTP_LENGTH = 6;

/**
 * Membuat kode OTP acak secara kriptografis.
 *
 * `randomInt` memakai sumber acak kriptografis, bukan `Math.random`.
 *
 * @returns kode OTP sepanjang {@link OTP_LENGTH} digit.
 */
export const generateOtpCode = (): string =>
  randomInt(0, 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, '0');

/**
 * Menghitung hash kode OTP yang disimpan di database.
 *
 * Hash memakai HMAC-SHA256 dengan secret server sebagai pepper. Kode OTP
 * hanya 6 digit sehingga hash polos (tanpa pepper) bisa dibalik brute
 * force dari dump database; dengan pepper, kebocoran hash tidak cukup
 * untuk recovering kode.
 *
 * @param code - kode OTP mentah.
 * @returns hash heksadesimal.
 */
export const hashOtp = (code: string): string =>
  createHmac('sha256', env.jwtSecret).update(code).digest('hex');

/**
 * Membandingkan kode OTP dengan hash yang tersimpan memakai perbandingan
 * waktu-konstan.
 *
 * @param storedHash - hash kode OTP yang tersimpan.
 * @param given - kode OTP yang diinput pengguna.
 * @returns `true` bila kode cocok.
 */
export const isOtpMatch = (storedHash: string, given: string): boolean => {
  const stored = Buffer.from(storedHash, 'hex');
  const candidate = Buffer.from(hashOtp(given), 'hex');

  if (stored.length !== candidate.length) return false;

  return timingSafeEqual(stored, candidate);
};
