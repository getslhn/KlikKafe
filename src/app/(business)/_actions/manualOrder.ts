'use server';

import { revalidatePath } from 'next/cache';

import { ok, toActionResult } from '@/helpers/actionResult';
import { requireRole } from '@/lib/session';
import * as OrderQuery from '@/app/(business)/_queries/order';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { Order } from '@/@types/catalog';

/**
 * Membuat pesanan manual untuk pelanggan walk-in.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `customerName`, `orderType`, `tableId`,
 * `paymentMethod`, `notes`, dan `lines` (JSON).
 * @returns sukses dengan pesanan yang dibuat.
 */
const manualOrderAction = async (
  _prev: ActionResult<Order> | null,
  formData: FormData,
): Promise<ActionResult<Order>> => {
  try {
    await requireRole('admin');

    let lines: unknown = [];

    try {
      lines = JSON.parse(String(formData.get('lines') ?? '[]'));
    } catch {
      lines = [];
    }

    const input = CatalogValidator.validateManualOrder({
      customerName: formData.get('customerName'),
      orderType: formData.get('orderType'),
      tableId: formData.get('tableId'),
      paymentMethod: formData.get('paymentMethod'),
      notes: formData.get('notes'),
      lines,
    });

    const order = await OrderQuery.createManualOrder(input);

    revalidatePath('/admin/manual-orders');
    revalidatePath('/admin/orders');
    revalidatePath('/admin');

    return ok('ORDER_CREATED', order);
  } catch (err: unknown) {
    return toActionResult<Order>(err);
  }
};

export default manualOrderAction;
