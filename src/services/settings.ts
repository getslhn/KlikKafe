import 'server-only';

import { pool } from '@/lib/pg';

/**
 * Kunci pengaturan cafe yang dipakai aplikasi.
 */
export const SETTING_KEYS = {
  /** Menentukan papan peringkat poin ditampilkan atau tidak. */
  leaderboardVisible: 'leaderboard_visible',
} as const;

export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS];

/**
 * Mengambil nilai pengaturan cafe.
 *
 * @param key - kunci pengaturan.
 * @param fallback - nilai cadangan bila pengaturan belum ada.
 * @returns nilai pengaturan sebagai teks.
 */
export const getSetting = async (key: string, fallback = ''): Promise<string> => {
  const result = await pool.query<{ value: string }>(
    `
    SELECT value
      FROM cafe_settings
     WHERE key = $1
    `,
    [key],
  );

  return result.rows[0]?.value ?? fallback;
};

/**
 * Mengambil nilai pengaturan cafe sebagai boolean.
 *
 * @param key - kunci pengaturan.
 * @param fallback - nilai cadangan bila pengaturan belum ada.
 * @returns `true` bila nilainya `true`.
 */
export const getBooleanSetting = async (key: string, fallback = false): Promise<boolean> => {
  const value = await getSetting(key);

  if (value === '') return fallback;

  return value === 'true';
};

/**
 * Menyimpan nilai pengaturan cafe.
 *
 * @param key - kunci pengaturan.
 * @param value - nilai baru.
 * @returns `void`.
 */
export const setSetting = async (key: string, value: string): Promise<void> => {
  await pool.query(
    `
    INSERT INTO cafe_settings (key, value)
    VALUES ($1, $2)
    ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value,
        updated_at = NOW()
    `,
    [key, value],
  );
};

/**
 * Memeriksa apakah papan peringkat poin ditampilkan.
 *
 * @returns `true` bila papan peringkat aktif.
 */
export const isLeaderboardVisible = async (): Promise<boolean> =>
  getBooleanSetting(SETTING_KEYS.leaderboardVisible, true);
