'use server';

import { revalidatePath } from 'next/cache';

import { describeItemAvailability } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as MenuQuery from '@/app/(business)/_queries/menu';

import type { ActionResult } from '@/@types/globals';

/**
 * Mengubah ketersediaan item menu (tandai habis atau stok kembali).
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `itemId` dan `isAvailable`.
 * @returns sukses bila item berhasil diperbarui.
 */
const toggleItemAvailabilityAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const admin = await requireRole('admin');

    const itemId = String(formData.get('itemId') ?? '');
    const isAvailable = formData.get('isAvailable') === 'true';

    if (!itemId) throw new Error('itemId wajib diisi');

    const itemName = await MenuQuery.setItemAvailability(itemId, isAvailable);

    if (!itemName) {
      return {
        status: 'error',
        title: 'Menu Tidak Ditemukan',
        message: 'Item menu yang dimaksud sudah tidak ada.',
      };
    }

    revalidatePath('/admin/menu');
    revalidatePath('/menu');

    await logAudit({
      action: AUDIT_ACTIONS.itemAvailabilityToggled,
      actor: admin,
      entityType: 'menu_item',
      entityId: itemId,
      detail: describeItemAvailability(itemName, isAvailable),
    });

    return ok('ITEM_AVAILABILITY_UPDATED');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default toggleItemAvailabilityAction;
