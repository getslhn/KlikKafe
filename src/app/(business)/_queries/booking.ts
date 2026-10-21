import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';

import type { Booking, BookingStatus } from '@/@types/catalog';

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
           b.booking_date, b.booking_time, b.party_size, b.status, b.notes, b.created_at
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
 * Mengubah status booking dan menyesuaikan status meja.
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
    const current = await client.query<{ table_id: string | null; status: BookingStatus }>(
      `
      SELECT table_id, status FROM bookings WHERE id = $1 FOR UPDATE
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
                 booking_date, booking_time, party_size, status, notes, created_at
      `,
      [bookingId, status],
    );

    const booking = result.rows[0];

    if (!booking) throw new AppError('INTERNAL');

    if (previous.table_id) {
      const tableStatus = status === 'confirmed' ? 'reserved' : 'available';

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
