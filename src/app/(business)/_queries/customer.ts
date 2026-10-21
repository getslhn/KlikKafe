import { pool } from '@/lib/pg';

import type { UserData, CustomerSortKey } from '@/@types/user';

/** Kolom yang boleh dipakai untuk pengurutan pelanggan. */
const SORTABLE_COLUMNS: Record<CustomerSortKey, string> = {
  created_at: 'created_at',
  name: 'name',
  phone: 'phone',
};

/**
 * Mengambil daftar pelanggan dengan paginasi (hanya role customer).
 *
 * @param options - batas, offset, kolom urut, arah urut.
 * @returns daftar pelanggan.
 */
export const listCustomers = async (options: {
  limit: number;
  offset: number;
  sortBy: CustomerSortKey;
  direction: 'asc' | 'desc';
}): Promise<UserData[]> => {
  const column = SORTABLE_COLUMNS[options.sortBy];
  const direction = options.direction === 'asc' ? 'ASC' : 'DESC';

  const result = await pool.query<UserData>(
    `
    SELECT id, phone, name, password_hash, role, username, email, stamp_count, created_at, updated_at
      FROM users
     WHERE role = 'customer'
     ORDER BY ${column} ${direction}
     LIMIT $1 OFFSET $2
    `,
    [options.limit, options.offset],
  );

  return result.rows;
};

/**
 * Menghitung total pelanggan.
 *
 * @returns jumlah total pelanggan.
 */
export const countCustomers = async (): Promise<number> => {
  const result = await pool.query<{ count: string }>(
    `
    SELECT COUNT(*)::text AS count FROM users WHERE role = 'customer'
    `,
  );

  return Number.parseInt(result.rows[0]?.count ?? '0', 10);
};

/**
 * Memvalidasi parameter daftar pelanggan dari `searchParams`.
 *
 * @param query - `searchParams` mentah.
 * @returns opsi paginasi yang aman.
 */
export const validateCustomerList = (
  query: unknown,
): {
  limit: number;
  offset: number;
  sortBy: CustomerSortKey;
  direction: 'asc' | 'desc';
} => {
  const source = (typeof query === 'object' && query !== null ? query : {}) as Record<
    string,
    unknown
  >;

  const toInt = (value: unknown, fallback: number): number => {
    const parsed = typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;

    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };

  const limit = Math.min(toInt(source['limit'], 20), 100);
  const page = Math.max(toInt(source['page'], 1), 1);
  const sortBy: CustomerSortKey =
    source['sortBy'] === 'name' || source['sortBy'] === 'phone'
      ? (source['sortBy'] as CustomerSortKey)
      : 'created_at';
  const direction = source['direction'] === 'asc' ? 'asc' : 'desc';

  return { limit, offset: (page - 1) * limit, sortBy, direction };
};
