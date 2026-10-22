import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';

import type { CafeTable, TableStatus } from '@/@types/catalog';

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

/**
 * Mengubah status meja secara manual oleh admin.
 *
 * Meja berstatus `reserved` atau `occupied` tidak bisa dipilih pelanggan,
 * sehingga status meja menentukan Availability meja. Meja yang masih
 * punya booking aktif tidak boleh dikembalikan menjadi `available`.
 *
 * @param tableId - ID meja.
 * @param status - status baru.
 * @returns meja yang diperbarui.
 */
export const updateTableStatus = async (
  tableId: string,
  status: TableStatus,
): Promise<CafeTable> => {
  return withTransaction(async (client) => {
    const current = await client.query<{ id: string }>(
      `
      SELECT id FROM cafe_tables WHERE id = $1 FOR UPDATE
      `,
      [tableId],
    );

    if (!current.rows[0]) throw new AppError('NOT_FOUND');

    if (status === 'available') {
      const active = await client.query(
        `
        SELECT 1
          FROM bookings
         WHERE table_id = $1
           AND status IN ('pending', 'confirmed')
         LIMIT 1
        `,
        [tableId],
      );

      if (active.rowCount && active.rowCount > 0) {
        throw new AppError('CONFLICT', {
          status: 'Meja masih punya booking aktif. Selesaikan bookingnya dulu.',
        });
      }
    }

    const result = await client.query<CafeTable>(
      `
      UPDATE cafe_tables
         SET status = $2, updated_at = NOW()
       WHERE id = $1
       RETURNING id, code, capacity, status
      `,
      [tableId, status],
    );

    const table = result.rows[0];

    if (!table) throw new AppError('INTERNAL');

    return table;
  });
};
