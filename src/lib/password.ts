import 'server-only';

import { compare, hash } from 'bcryptjs';

/** Jumlah putaran bcrypt (10 = nilai standar yang cukup kuat). */
const SALT_ROUNDS = 10;

/**
 * Hash bcrypt dengan putaran tetap untuk akun yang tidak ada, supaya
 * waktu proses verifikasi tidak membocorkan keberadaan akun.
 */
const DUMMY_HASH = '$2b$10$jZGkh8e.GW9yKdPxCTK4N.JGqOEem7KX5st.Ha00iA302yOlLfzFG';

/**
 * Membuat hash password untuk disimpan.
 *
 * @param password - password mentah.
 * @returns string hash bcrypt.
 */
export const hashPassword = async (password: string): Promise<string> =>
  hash(password, SALT_ROUNDS);

/**
 * Memverifikasi password terhadap hash tersimpan.
 *
 * Bila hash tidak ada, verifikasi tetap berjalan terhadap hash palsu
 * agar waktu proses tidak membocorkan keberadaan akun.
 *
 * @param password - password mentah.
 * @param stored - hash tersimpan, atau `undefined` bila akun tidak ada.
 * @returns `true` bila cocok.
 */
export const verifyPassword = async (
  password: string,
  stored: string | undefined,
): Promise<boolean> => {
  if (!stored) {
    await compare(password, DUMMY_HASH);

    return false;
  }

  try {
    return await compare(password, stored);
  } catch {
    // Hash rusak tidak boleh jadi error; diperlakukan sebagai tidak cocok.
    return false;
  }
};
