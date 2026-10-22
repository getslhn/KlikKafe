'use server';

import { revalidatePath } from 'next/cache';

import { describeTable } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as TableQuery from '@/app/(business)/_queries/table';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { CafeTable } from '@/@types/catalog';

/**
 * Menyimpan meja baru atau memperbarui yang ada.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `id`, `code`, dan `capacity`.
 * @returns sukses dengan meja yang tersimpan.
 */
const upsertTableAction = async (
  _prev: ActionResult<CafeTable> | null,
  formData: FormData,
): Promise<ActionResult<CafeTable>> => {
  try {
    const admin = await requireRole('admin');

    const input = CatalogValidator.validateTableInput({
      id: formData.get('id'),
      code: formData.get('code'),
      capacity: formData.get('capacity'),
    });

    const table = await TableQuery.upsertTable(input);

    await logAudit({
      action: AUDIT_ACTIONS.tableSaved,
      actor: admin,
      entityType: 'table',
      entityId: table.id,
      detail: describeTable(table),
    });

    revalidatePath('/admin/tables');
    revalidatePath('/booking');

    return ok('TABLE_SAVED', table);
  } catch (err: unknown) {
    return toActionResult<CafeTable>(err);
  }
};

export default upsertTableAction;
