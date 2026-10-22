'use server';

import { revalidatePath } from 'next/cache';

import { describeOrderStatus } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as OrderQuery from '@/app/(business)/_queries/order';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { Order } from '@/@types/catalog';

/**
 * Mengubah status pesanan dan menandai lunas.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `orderId`, `status`, dan `isPaid`.
 * @returns sukses dengan pesanan yang diperbarui.
 */
const updateOrderStatusAction = async (
  _prev: ActionResult<Order> | null,
  formData: FormData,
): Promise<ActionResult<Order>> => {
  try {
    const admin = await requireRole('admin');

    const input = CatalogValidator.validateOrderStatusInput({
      orderId: formData.get('orderId'),
      status: formData.get('status'),
      isPaid: formData.get('isPaid') === 'true',
    });

    const order = await OrderQuery.updateOrderStatus(input.orderId, input.status, input.isPaid);

    await logAudit({
      action: AUDIT_ACTIONS.orderStatusUpdated,
      actor: admin,
      entityType: 'order',
      entityId: order.id,
      detail: describeOrderStatus(order),
    });

    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    revalidatePath('/orders');

    return ok('ORDER_STATUS_UPDATED', order);
  } catch (err: unknown) {
    return toActionResult<Order>(err);
  }
};

export default updateOrderStatusAction;
