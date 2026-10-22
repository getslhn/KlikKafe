import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';

import type { Booking, CafeTable } from '@/@types/catalog';

/**
 * Mengambil meja cafe yang masih bisa dipilih pelanggan (mis. memilih
 * meja saat checkout).
 *
 * Meja berstatus `reserved` (Dipesan) dan `occupied` (Terisi) tidak
 * ditampilkan karena sedang dipakai.
 *
 * @returns daftar meja terurut per kapasitas.
 */
export const listTables = async (): Promise<CafeTable[]> => {
  const result = await pool.query<CafeTable>(
    `
    SELECT id, code, capacity, status
      FROM cafe_tables
     WHERE status = 'available'
     ORDER BY capacity, code
    `,
  );

  return result.rows;
};

/**
 * Mengambil meja yang tersedia untuk tanggal dan jam tertentu.
 *
 * Meja harus berstatus `available` (Tersedia): meja yang sudah Dipesan
 * atau Terisi tidak bisa dipilih. Meja yang sudah dibooking (status
 * pending/confirmed) pada slot yang sama juga dikecualikan, dan
 * kapasitasnya harus cukup untuk jumlah orang.
 *
 * @param date - tanggal booking (YYYY-MM-DD).
 * @param time - jam booking (HH:MM).
 * @param partySize - jumlah orang.
 * @returns daftar meja yang bisa dipilih.
 */
export const listAvailableTables = async (
  date: string,
  time: string,
  partySize: number,
): Promise<CafeTable[]> => {
  const result = await pool.query<CafeTable>(
    `
    SELECT t.id, t.code, t.capacity, t.status
      FROM cafe_tables t
     WHERE t.capacity >= $3
       AND t.status = 'available'
       AND NOT EXISTS (
         SELECT 1
           FROM bookings b
          WHERE b.table_id = t.id
            AND b.booking_date = $1
            AND b.booking_time = $2
            AND b.status IN ('pending', 'confirmed')
       )
     ORDER BY t.capacity, t.code
    `,
    [date, time, partySize],
  );

  return result.rows;
};

/**
 * Membuat booking meja baru.
 *
 * @param params - pelanggan, meja, tanggal, jam, jumlah orang, catatan.
 * @returns booking yang baru dibuat.
 */
export const createBooking = async (params: {
  customerId: string;
  customerName: string;
  tableId: string;
  date: string;
  time: string;
  partySize: number;
  notes: string;
}): Promise<Booking> => {
  return withTransaction(async (client) => {
    const table = await client.query<CafeTable>(
      `
      SELECT id, code, capacity, status FROM cafe_tables WHERE id = $1 FOR UPDATE
      `,
      [params.tableId],
    );

    const selectedTable = table.rows[0];

    if (!selectedTable) throw new AppError('NOT_FOUND');

    if (selectedTable.capacity < params.partySize) {
      throw new AppError('VALIDATION', { tableId: 'Kapasitas meja tidak cukup.' });
    }

    // Meja yang sudah Dipesan atau Terisi tidak bisa dipesan lagi.
    if (selectedTable.status !== 'available') {
      throw new AppError('CONFLICT', {
        tableId: 'Meja ini sudah tidak tersedia. Silakan pilih meja lain.',
      });
    }

    const clash = await client.query(
      `
      SELECT 1
        FROM bookings
       WHERE table_id = $1
         AND booking_date = $2
         AND booking_time = $3
         AND status IN ('pending', 'confirmed')
       LIMIT 1
      `,
      [params.tableId, params.date, params.time],
    );

    if (clash.rowCount && clash.rowCount > 0) {
      throw new AppError('CONFLICT', {
        tableId: 'Meja ini sudah dipesan pada jam tersebut. Pilih jam atau meja lain.',
      });
    }

    const result = await client.query<Booking>(
      `
      INSERT INTO bookings (
        customer_id, customer_name, table_id, booking_date, booking_time, party_size, status, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)
      RETURNING id, customer_id, customer_name, table_id, $8::text AS table_code,
                booking_date::text AS booking_date, booking_time, party_size, status, notes,
                created_at
    `,
      [
        params.customerId,
        params.customerName,
        params.tableId,
        params.date,
        params.time,
        params.partySize,
        params.notes,
        selectedTable.code,
      ],
    );

    const booking = result.rows[0];

    if (!booking) throw new AppError('INTERNAL');

    return booking;
  });
};

/**
 * Mengambil riwayat booking seorang pelanggan.
 *
 * @param customerId - ID pelanggan.
 * @returns daftar booking, terbaru lebih dulu.
 */
export const listMyBookings = async (customerId: string): Promise<Booking[]> => {
  const result = await pool.query<Booking>(
    `
    SELECT b.id, b.customer_id, b.customer_name, b.table_id, t.code AS table_code,
           b.booking_date::text AS booking_date, b.booking_time, b.party_size, b.status, b.notes,
           b.created_at
      FROM bookings b
      LEFT JOIN cafe_tables t ON t.id = b.table_id
     WHERE b.customer_id = $1
     ORDER BY b.booking_date DESC, b.booking_time DESC
    `,
    [customerId],
  );

  return result.rows;
};
