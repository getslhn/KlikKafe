'use server';

import { revalidatePath } from 'next/cache';

import { describeMenuItem } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as MenuQuery from '@/app/(business)/_queries/menu';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { AdminMenuItem } from '@/app/(business)/_queries/menu';

/**
 * Menyimpan item menu baru atau memperbarui yang ada.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `id`, `categoryId`, `name`, `description`,
 * `price`, `isAvailable`, dan `options` (JSON).
 * @returns sukses dengan item menu yang tersimpan.
 */
const upsertMenuItemAction = async (
  _prev: ActionResult<AdminMenuItem> | null,
  formData: FormData,
): Promise<ActionResult<AdminMenuItem>> => {
  try {
    const admin = await requireRole('admin');

    let options: unknown = [];

    try {
      options = JSON.parse(String(formData.get('options') ?? '[]'));
    } catch {
      options = [];
    }

    const input = CatalogValidator.validateMenuItemInput({
      id: formData.get('id'),
      categoryId: formData.get('categoryId'),
      name: formData.get('name'),
      description: formData.get('description'),
      price: formData.get('price'),
      isAvailable: formData.get('isAvailable') === 'true',
      options,
    });

    const item = await MenuQuery.upsertMenuItem(input);

    await logAudit({
      action: AUDIT_ACTIONS.menuItemSaved,
      actor: admin,
      entityType: 'menu_item',
      entityId: item.id,
      detail: describeMenuItem(item),
    });

    revalidatePath('/admin/menu');
    revalidatePath('/menu');

    return ok('MENU_ITEM_SAVED', item);
  } catch (err: unknown) {
    return toActionResult<AdminMenuItem>(err);
  }
};

export default upsertMenuItemAction;
