import 'server-only';

import { randomBytes } from 'node:crypto';

import { AppError } from '@/helpers/appError';
import { withTransaction } from '@/lib/pg';

import type { Order, OrderItem, OrderLineInput, PaymentMethod } from '@/@types/catalog';

/**
 * Membuat nomor pesanan unik.
 *
 * @returns nomor pesanan dengan format `ORD-YYYYMMDD-XXXX`.
 */
const generateOrderNumber = (): string => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const randomPart = randomBytes(2).toString('hex').toUpperCase();

  return `ORD-${datePart}-${randomPart}`;
};

/**
 * Membuat pesanan beserta itemnya dalam satu transaksi.
 *
 * Total dan harga item dihitung ulang dari database, bukan dari nilai
 * yang dikirim klien, supaya harga yang disimpan selalu benar.
 *
 * @param params - pelanggan (boleh `null` untuk pesanan manual walk-in),
 * tipe pesanan, item pesanan, dan catatan.
 * @returns pesanan yang baru dibuat lengkap dengan itemnya.
 */
export const createOrder = async (params: {
  customerId: string | null;
  customerName: string;
  orderType: 'dine_in' | 'take_away';
  tableId: string | null;
  paymentMethod: PaymentMethod;
  notes: string;
  lines: OrderLineInput[];
}): Promise<Order> => {
  return withTransaction(async (client) => {
    const itemIds = [...new Set(params.lines.map((line) => line.itemId))];

    const priceResult = await client.query<{ id: string; name: string; price: number }>(
      `
      SELECT id, name, price FROM menu_items WHERE id = ANY($1::uuid[])
      `,
      [itemIds],
    );

    const priceMap = new Map(priceResult.rows.map((row) => [row.id, row]));

    for (const line of params.lines) {
      if (!priceMap.has(line.itemId)) throw new AppError('NOT_FOUND');
    }

    const total = params.lines.reduce((sum, line) => {
      const item = priceMap.get(line.itemId);

      return sum + (item?.price ?? 0) * line.quantity;
    }, 0);

    // Nomor pesanan bersifat unik; coba ulang bila tabrakan.
    let orderId = '';
    let orderNumber = '';

    for (let attempt = 0; attempt < 3; attempt += 1) {
      orderNumber = generateOrderNumber();

      const result = await client.query<{ id: string }>(
        `
        INSERT INTO orders (
          order_number, customer_id, customer_name, order_type, status,
          table_id, total, payment_method, is_paid, notes
        )
        VALUES ($1, $2, $3, $4, 'pending', $5, $6, $7, FALSE, $8)
        ON CONFLICT (order_number) DO NOTHING
        RETURNING id
        `,
        [
          orderNumber,
          params.customerId,
          params.customerName,
          params.orderType,
          params.tableId,
          total,
          params.paymentMethod,
          params.notes,
        ],
      );

      const row = result.rows[0];

      if (row) {
        orderId = row.id;
        break;
      }
    }

    if (!orderId) throw new AppError('CONFLICT');

    for (const line of params.lines) {
      const item = priceMap.get(line.itemId);

      await client.query(
        `
        INSERT INTO order_items (order_id, item_id, name, price, quantity, options, notes)
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
        `,
        [
          orderId,
          line.itemId,
          item?.name ?? line.name ?? '',
          item?.price ?? line.price ?? 0,
          line.quantity,
          JSON.stringify(line.options),
          line.notes,
        ],
      );
    }

    const orderResult = await client.query<Order>(
      `
      SELECT o.id, o.order_number, o.customer_id, o.customer_name, o.order_type, o.status,
             o.table_id, NULL::text AS table_code, o.total, o.payment_method, o.is_paid,
             o.notes, o.created_at
        FROM orders o
       WHERE o.id = $1
      `,
      [orderId],
    );

    const order = orderResult.rows[0];

    if (!order) throw new AppError('INTERNAL');

    const itemsResult = await client.query<OrderItem>(
      `
      SELECT id, order_id, item_id, name, price, quantity, options, notes
        FROM order_items
       WHERE order_id = $1
       ORDER BY created_at
      `,
      [orderId],
    );

    return { ...order, items: itemsResult.rows };
  });
};
