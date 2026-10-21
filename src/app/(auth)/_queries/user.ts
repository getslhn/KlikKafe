import { pool } from '@/lib/pg';

import type { UserData } from '@/@types/user';

/** Kolom yang diambil untuk kebutuhan autentikasi. */
const AUTH_COLUMNS =
  'id, phone, name, password_hash, role, username, email, stamp_count, created_at, updated_at';

/**
 * Mencari user admin berdasarkan username ATAU email.
 *
 * Pencocokan bersifat case-insensitive dan hanya berlaku pada akun yang
 * memiliki username atau email terisi.
 *
 * @param identifier - username atau email admin.
 * @returns user data termasuk password_hash, atau `undefined`.
 */
export const findAuthByIdentifier = async (identifier: string): Promise<UserData | undefined> => {
  const result = await pool.query<UserData>(
    `
    SELECT ${AUTH_COLUMNS}
      FROM users
     WHERE LOWER(username) = LOWER($1)
        OR LOWER(email) = LOWER($1)
     LIMIT 1
    `,
    [identifier],
  );

  return result.rows[0];
};

/**
 * Mencari user berdasarkan nomor HP (login pelanggan).
 *
 * @param phone - nomor HP.
 * @returns user data termasuk password_hash, atau `undefined`.
 */
export const findAuthByPhone = async (phone: string): Promise<UserData | undefined> => {
  const result = await pool.query<UserData>(
    `
    SELECT ${AUTH_COLUMNS}
      FROM users
     WHERE phone = $1
    `,
    [phone],
  );

  return result.rows[0];
};

/**
 * Mencari user berdasarkan ID (untuk session guard).
 *
 * @param id - user ID.
 * @returns user data tanpa password_hash, atau `undefined`.
 */
export const findById = async (id: string): Promise<UserData | undefined> => {
  const result = await pool.query<UserData>(
    `
    SELECT ${AUTH_COLUMNS}
      FROM users
     WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
};

/**
 * Mencari pelanggan (role customer) berdasarkan ID.
 *
 * @param id - user ID.
 * @returns customer data, atau `undefined`.
 */
export const findCustomerById = async (id: string): Promise<UserData | undefined> => {
  const result = await pool.query<UserData>(
    `
    SELECT ${AUTH_COLUMNS}
      FROM users
     WHERE id = $1 AND role = 'customer'
    `,
    [id],
  );

  return result.rows[0];
};

/**
 * Memeriksa apakah nomor HP sudah terdaftar.
 *
 * @param phone - nomor HP.
 * @returns `true` bila sudah ada.
 */
export const phoneExists = async (phone: string): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
    SELECT EXISTS(
      SELECT 1 FROM users WHERE phone = $1
    ) AS exists
    `,
    [phone],
  );

  return result.rows[0]?.exists ?? false;
};
