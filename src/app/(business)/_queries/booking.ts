import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';

import type { PoolClient } from 'pg';
import type { Booking, BookingStatus, TableStatus } from '@/@types/catalog';

/**
 * Mengambil daftar booking untuk admin.
 *
 * @param options - filter status (opsional) dan batas jumlah baris.
 * @returns daftar booking terbaru.
 */
export const listBookings = async (options: {
  status?: BookingStatus | null;
  limit?: number;
}): Promise<Booking[]> => {
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (options.status) {
    params.push(options.status);
    conditions.push(`b.status = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = Math.min(options.limit ?? 50, 200);

  const result = await pool.query<Booking>(
    `
    SELECT b.id, b.customer_id, b.customer_name, b.table_id, t.code AS table_code,
           b.booking_date::text AS booking_date, b.booking_time, b.party_size, b.status, b.notes,
           b.created_at
      FROM bookings b
      LEFT JOIN cafe_tables t ON t.id = b.table_id
      ${where}
     ORDER BY b.booking_date, b.booking_time
     LIMIT ${limit}
    `,
    params,
  );

  return result.rows;
};

/**
 * Memeriksa apakah meja masih dipakai booking lain yang aktif.
 *
 * @param client - client transaksi database.
 * @param tableId - ID meja.
 * @param excludeBookingId - booking yang sedang diproses (diabaikan).
 * @returns `true` bila ada booking `pending` atau `confirmed` lain.
 */
const hasOtherActiveBooking = async (
  client: PoolClient,
  tableId: string,
  excludeBookingId: string,
): Promise<boolean> => {
  const result = await client.query(
    `
    SELECT 1
      FROM bookings
     WHERE table_id = $1
       AND id <> $2
       AND status IN ('pending', 'confirmed')
     LIMIT 1
    `,
    [tableId, excludeBookingId],
  );

  return Boolean(result.rowCount && result.rowCount > 0);
};

/**
 * Mengubah status booking dan menyesuaikan status meja.
 *
 * Status meja mengikuti status booking: booking yang dikonfirmasi membuat
 * meja `reserved` (Dipesan), booking yang selesai mengosongkan kembali
 * meja menjadi `available` (Tersedia) supaya bisa dipesan lagi. Booking
 * yang ditolak atau dibatalkan hanya melepas reservasi; meja yang sedang
 * `occupied` (Terisi) tidak ikut dikosongkan.
 *
 * @param bookingId - ID booking.
 * @param status - status baru.
 * @returns booking yang diperbarui.
 */
export const updateBookingStatus = async (
  bookingId: string,
  status: BookingStatus,
): Promise<Booking> => {
  return withTransaction(async (client) => {
    const current = await client.query<{
      table_id: string | null;
      status: BookingStatus;
      table_status: TableStatus | null;
    }>(
      `
      SELECT b.table_id, b.status, t.status AS table_status
        FROM bookings b
        LEFT JOIN cafe_tables t ON t.id = b.table_id
       WHERE b.id = $1
       FOR UPDATE OF b
      `,
      [bookingId],
    );

    const previous = current.rows[0];

    if (!previous) throw new AppError('NOT_FOUND');

    const result = await client.query<Booking>(
      `
      UPDATE bookings
         SET status = $2, updated_at = NOW()
       WHERE id = $1
       RETURNING id, customer_id, customer_name, table_id, NULL::text AS table_code,
                 booking_date::text AS booking_date, booking_time, party_size, status, notes,
                 created_at
      `,
      [bookingId, status],
    );

    const booking = result.rows[0];

    if (!booking) throw new AppError('INTERNAL');

    if (previous.table_id) {
      let tableStatus: TableStatus = 'available';

      if (status === 'confirmed') {
        tableStatus = 'reserved';
      } else if (status !== 'completed' && previous.table_status === 'occupied') {
        // Pelanggan masih memakai meja; pembatalan booking tidak boleh
        // membuat meja terlihat tersedia.
        tableStatus = 'occupied';
      }

      if (
        tableStatus === 'available' &&
        (await hasOtherActiveBooking(client, previous.table_id, bookingId))
      ) {
        tableStatus = 'reserved';
      }

      await client.query(
        `
        UPDATE cafe_tables SET status = $2, updated_at = NOW() WHERE id = $1
        `,
        [previous.table_id, tableStatus],
      );
    }

    return booking;
  });
};
