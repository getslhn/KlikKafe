import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';
import { createOrder } from '@/services/orders';
import { awardOrderPoints } from '@/services/pointLedger';

import type { ManualOrderInput, Order, OrderItem, OrderStatus } from '@/@types/catalog';

/** Ringkasan untuk kartu dasbor admin. */
export type DashboardStats = {
  /** Jumlah pesanan hari ini. */
  todayOrders: number;
  /** Jumlah booking aktif hari ini. */
  activeBookings: number;
  /** Jumlah pelanggan baru hari ini. */
  newCustomers: number;
  /** Jumlah meja yang tersedia. */
  availableTables: number;
};

/**
 * Mengambil daftar pesanan untuk admin.
 *
 * @param options - filter status (opsional), batas, dan offset.
 * @returns daftar pesanan terbaru beserta itemnya.
 */
export const listOrders = async (options: {
  status?: OrderStatus | null;
  limit: number;
  offset: number;
}): Promise<Order[]> => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options.status) {
    params.push(options.status);
    conditions.push(`o.status = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  params.push(options.limit, options.offset);

  const result = await pool.query<Order>(
    `
    SELECT o.id, o.order_number, o.customer_id, o.customer_name, o.order_type, o.status,
           o.table_id, t.code AS table_code, o.total, o.payment_method, o.is_paid,
           o.notes, o.created_at
      FROM orders o
      LEFT JOIN cafe_tables t ON t.id = o.table_id
      ${where}
     ORDER BY o.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}
    `,
    params,
  );

  const orders = result.rows;

  if (orders.length === 0) return orders;

  const itemsResult = await pool.query<OrderItem>(
    `
    SELECT id, order_id, item_id, name, price, quantity, options, notes
      FROM order_items
     WHERE order_id = ANY($1::uuid[])
     ORDER BY created_at
    `,
    [orders.map((order) => order.id)],
  );

  const grouped = new Map<string, OrderItem[]>();

  for (const item of itemsResult.rows) {
    const list = grouped.get(item.order_id) ?? [];

    list.push(item);
    grouped.set(item.order_id, list);
  }

  return orders.map((order) => ({ ...order, items: grouped.get(order.id) ?? [] }));
};

/**
 * Mengubah status pesanan dan menandai lunas.
 *
 * Saat pesanan selesai dan pelanggannya ada, jumlah stamp pelanggan
 * bertambah satu dan poin loyalitas diberikan sesuai aturan poin yang
 * berlaku.
 *
 * @param orderId - ID pesanan.
 * @param status - status baru.
 * @param isPaid - apakah pesanan ditandai lunas.
 * @returns pesanan yang diperbarui.
 */
export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus,
  isPaid: boolean,
): Promise<Order> => {
  return withTransaction(async (client) => {
    const current = await client.query<{ status: OrderStatus; customer_id: string | null }>(
      `
      SELECT status, customer_id FROM orders WHERE id = $1 FOR UPDATE
      `,
      [orderId],
    );

    const previous = current.rows[0];

    if (!previous) throw new AppError('NOT_FOUND');

    const result = await client.query<Order>(
      `
      UPDATE orders
         SET status = $2,
             is_paid = $3,
             updated_at = NOW()
       WHERE id = $1
       RETURNING id, order_number, customer_id, customer_name, order_type, status,
                 table_id, NULL::text AS table_code, total, payment_method, is_paid,
                 notes, created_at
      `,
      [orderId, status, isPaid],
    );

    const order = result.rows[0];

    if (!order) throw new AppError('INTERNAL');

    if (status === 'completed' && previous.status !== 'completed' && previous.customer_id) {
      const stampResult = await client.query<{ stamp_count: number }>(
        `
        UPDATE users
           SET stamp_count = stamp_count + 1,
               updated_at = NOW()
         WHERE id = $1
         RETURNING stamp_count
        `,
        [previous.customer_id],
      );

      await awardOrderPoints(client, {
        userId: previous.customer_id,
        orderId,
        orderNumber: order.order_number,
        stampCount: stampResult.rows[0]?.stamp_count ?? 0,
      });
    }

    return order;
  });
};

/**
 * Membuat pesanan manual untuk pelanggan walk-in.
 *
 * Pesanan walk-in tidak terikat akun pelanggan, jadi `customer_id` diisi
 * `null`; nama pelanggan disimpan sebagai snapshot di `customer_name`.
 *
 * @param input - data pesanan manual yang sudah tervalidasi.
 * @returns pesanan yang baru dibuat.
 */
export const createManualOrder = async (input: ManualOrderInput): Promise<Order> =>
  createOrder({
    customerId: null,
    customerName: input.customerName,
    orderType: input.orderType,
    tableId: input.tableId,
    paymentMethod: input.paymentMethod,
    notes: input.notes,
    lines: input.lines,
  });

/**
 * Mengambil ringkasan dasbor admin.
 *
 * @returns angka ringkas untuk kartu dasbor.
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const result = await pool.query<{
    today_orders: string;
    active_bookings: string;
    new_customers: string;
    available_tables: string;
  }>(
    `
    SELECT
      (SELECT COUNT(*) FROM orders WHERE created_at::date = CURRENT_DATE)::text AS today_orders,
      (SELECT COUNT(*) FROM bookings
        WHERE booking_date = CURRENT_DATE AND status IN ('pending', 'confirmed'))::text AS active_bookings,
      (SELECT COUNT(*) FROM users
        WHERE role = 'customer' AND created_at::date = CURRENT_DATE)::text AS new_customers,
      (SELECT COUNT(*) FROM cafe_tables WHERE status = 'available')::text AS available_tables
    `,
  );

  const row = result.rows[0];

  return {
    todayOrders: Number.parseInt(row?.today_orders ?? '0', 10),
    activeBookings: Number.parseInt(row?.active_bookings ?? '0', 10),
    newCustomers: Number.parseInt(row?.new_customers ?? '0', 10),
    availableTables: Number.parseInt(row?.available_tables ?? '0', 10),
  };
};
