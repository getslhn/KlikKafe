'use server';

import { revalidatePath } from 'next/cache';

import { ok, toActionResult } from '@/helpers/actionResult';
import { createOrder } from '@/services/orders';
import { requireRole } from '@/lib/session';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { Order } from '@/@types/catalog';

/**
 * Membuat pesanan dari keranjang pelanggan.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `lines` (JSON), `orderType`, `tableId`,
 * `paymentMethod`, dan `notes`.
 * @returns sukses dengan pesanan yang dibuat.
 */
const checkoutAction = async (
  _prev: ActionResult<Order> | null,
  formData: FormData,
): Promise<ActionResult<Order>> => {
  try {
    const user = await requireRole('customer');

    let lines: unknown = [];

    try {
      lines = JSON.parse(String(formData.get('lines') ?? '[]'));
    } catch {
      lines = [];
    }

    const input = CatalogValidator.validateCheckout({
      orderType: formData.get('orderType'),
      tableId: formData.get('tableId'),
      paymentMethod: formData.get('paymentMethod'),
      notes: formData.get('notes'),
      lines,
    });

    const order = await createOrder({
      customerId: user.id,
      customerName: user.name,
      orderType: input.orderType,
      tableId: input.tableId,
      paymentMethod: input.paymentMethod,
      notes: input.notes,
      lines: input.lines,
    });

    revalidatePath('/orders');
    revalidatePath('/');

    return ok('ORDER_CREATED', order);
  } catch (err: unknown) {
    return toActionResult<Order>(err);
  }
};

export default checkoutAction;
