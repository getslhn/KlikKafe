import 'server-only';

import { envClient } from '@/config/envClient';

/**
 * Membaca env wajib; gagal cepat bila kosong.
 *
 * @param name - nama variabel.
 * @returns nilai variabel.
 */
const required = (name: string): string => {
  const value = process.env[name];

  if (!value) throw new Error(`Environment variable ${name} wajib diisi.`);

  return value;
};

/**
 * Konfigurasi environment sisi server.
 *
 * Semua konstanta bersama diturunkan dari `config/envClient.ts` supaya
 * nilai dasar (nama aplikasi, environment aktif) hanya ada di satu
 * tempat. Field rahasia hanya boleh dibaca di server.
 */
export const env = {
  ...envClient,

  /** URL koneksi PostgreSQL. */
  databaseUrl: required('DATABASE_URL'),

  /** Secret untuk menandatangani JWT. */
  jwtSecret: required('JWT_SECRET'),

  /** Nama cookie sesi. */
  sessionCookie: 'klikkafe_session',

  /** Durasi sesi dalam detik (1 jam). */
  sessionMaxAge: 60 * 60,

  /** Panjang kode OTP. */
  otpLength: 6,

  /** Kedaluwarsa OTP dalam menit. */
  otpExpiryMinutes: 5,

  /** Maksimal percobaan OTP. */
  otpMaxAttempts: 3,
} as const;

/** Nama cookie sesi (ekspor terpisah agar mudah diimpor). */
export const SESSION_COOKIE = env.sessionCookie;
