'use server';

import { revalidatePath } from 'next/cache';

import { describeTableStatus } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as TableQuery from '@/app/(business)/_queries/table';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { CafeTable } from '@/@types/catalog';

/**
 * Mengubah status meja secara manual oleh admin.
 *
 * Dipakai admin untuk menandai meja yang sedang dipakai pelanggan
 * (`occupied`) dan mengosongkannya kembali setelah pelanggan pergi
 * (`available`).
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `tableId` dan `status`.
 * @returns sukses dengan meja yang diperbarui.
 */
const updateTableStatusAction = async (
  _prev: ActionResult<CafeTable> | null,
  formData: FormData,
): Promise<ActionResult<CafeTable>> => {
  try {
    const admin = await requireRole('admin');

    const input = CatalogValidator.validateTableStatusInput({
      tableId: formData.get('tableId'),
      status: formData.get('status'),
    });

    const table = await TableQuery.updateTableStatus(input.tableId, input.status);

    await logAudit({
      action: AUDIT_ACTIONS.tableStatusUpdated,
      actor: admin,
      entityType: 'table',
      entityId: table.id,
      detail: describeTableStatus(table),
    });

    revalidatePath('/admin/tables');
    revalidatePath('/admin/bookings');
    revalidatePath('/admin');

    return ok('TABLE_STATUS_UPDATED', table);
  } catch (err: unknown) {
    return toActionResult<CafeTable>(err);
  }
};

export default updateTableStatusAction;
