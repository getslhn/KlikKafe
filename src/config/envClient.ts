/**
 * Konfigurasi yang aman dibaca dari Client Component.
 *
 * Isi file ini ikut ter-bundle ke browser, jadi TIDAK BOLEH memuat
 * secret. Nilai rahasia hanya boleh dibaca di server lewat
 * `config/env.ts` (yang mengimpor konstanta bersama dari file ini).
 */

/** Nama aplikasi. */
export const APP_NAME = 'KlikKafe';

/** Environment aktif. */
export const nodeEnv = process.env.NODE_ENV ?? 'development';

/** Konfigurasi sisi klien. */
export const envClient = {
  /** Nama aplikasi. */
  appName: APP_NAME,

  /** Environment aktif. */
  nodeEnv,

  /** Boolean turunan — jangan dibandingkan ulang dengan string. */
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  isTest: nodeEnv === 'test',
} as const;
