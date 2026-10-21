import { AppError } from '@/helpers/appError';
import { pool } from '@/lib/pg';

import type { CafeTable } from '@/@types/catalog';

/**
 * Mengambil seluruh meja cafe.
 *
 * @returns daftar meja terurut per kapasitas.
 */
export const listTables = async (): Promise<CafeTable[]> => {
  const result = await pool.query<CafeTable>(
    `
    SELECT id, code, capacity, status FROM cafe_tables ORDER BY capacity, code
    `,
  );

  return result.rows;
};

/**
 * Menyimpan meja baru atau memperbarui yang ada.
 *
 * @param input - ID meja (kosong = baru), kode, dan kapasitas.
 * @returns meja yang tersimpan.
 */
export const upsertTable = async (input: {
  id: string | null;
  code: string;
  capacity: number;
}): Promise<CafeTable> => {
  const result = input.id
    ? await pool.query<CafeTable>(
        `
        UPDATE cafe_tables
           SET code = $2, capacity = $3, updated_at = NOW()
         WHERE id = $1
         RETURNING id, code, capacity, status
        `,
        [input.id, input.code, input.capacity],
      )
    : await pool.query<CafeTable>(
        `
        INSERT INTO cafe_tables (code, capacity)
        VALUES ($1, $2)
        ON CONFLICT (code) DO UPDATE
           SET capacity = EXCLUDED.capacity, updated_at = NOW()
         RETURNING id, code, capacity, status
        `,
        [input.code, input.capacity],
      );

  const table = result.rows[0];

  if (!table) throw new AppError('CONFLICT');

  return table;
};
