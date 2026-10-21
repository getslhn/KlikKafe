import { pool } from '@/lib/pg';

import type { Order, OrderItem } from '@/@types/catalog';

/**
 * Mengambil riwayat pesanan seorang pelanggan.
 *
 * @param customerId - ID pelanggan.
 * @returns daftar pesanan terbaru beserta itemnya.
 */
export const listMyOrders = async (customerId: string): Promise<Order[]> => {
  const result = await pool.query<Order>(
    `
    SELECT o.id, o.order_number, o.customer_id, o.customer_name, o.order_type, o.status,
           o.table_id, t.code AS table_code, o.total, o.payment_method, o.is_paid,
           o.notes, o.created_at
      FROM orders o
      LEFT JOIN cafe_tables t ON t.id = o.table_id
     WHERE o.customer_id = $1
     ORDER BY o.created_at DESC
    `,
    [customerId],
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
 * Mengambil pesanan milik pelanggan tertentu.
 *
 * @param orderId - ID pesanan.
 * @param customerId - ID pelanggan pemilik.
 * @returns pesanan beserta itemnya, atau `undefined`.
 */
export const getMyOrder = async (
  orderId: string,
  customerId: string,
): Promise<Order | undefined> => {
  const result = await pool.query<Order>(
    `
    SELECT o.id, o.order_number, o.customer_id, o.customer_name, o.order_type, o.status,
           o.table_id, t.code AS table_code, o.total, o.payment_method, o.is_paid,
           o.notes, o.created_at
      FROM orders o
      LEFT JOIN cafe_tables t ON t.id = o.table_id
     WHERE o.id = $1 AND o.customer_id = $2
    `,
    [orderId, customerId],
  );

  const order = result.rows[0];

  if (!order) return undefined;

  const itemsResult = await pool.query<OrderItem>(
    `
    SELECT id, order_id, item_id, name, price, quantity, options, notes
      FROM order_items
     WHERE order_id = $1
     ORDER BY created_at
    `,
    [order.id],
  );

  return { ...order, items: itemsResult.rows };
};
