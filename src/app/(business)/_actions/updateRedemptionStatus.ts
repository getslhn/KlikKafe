'use server';

import { revalidatePath } from 'next/cache';

import { describeRedemptionStatus } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { setRedemptionStatus as setRedemptionStatusService } from '@/services/promos';
import { requireRole } from '@/lib/session';
import * as PromoValidator from '@/validators/promo';

import type { ActionResult } from '@/@types/globals';
import type { Redemption } from '@/@types/promo';

/**
 * Mengubah status penukaran promo.
 *
 * Penukaran yang ditolak mengembalikan poin pelanggan dan stok promo.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `redemptionId`, `status`, dan `note`.
 * @returns sukses dengan penukaran yang diperbarui.
 */
const updateRedemptionStatusAction = async (
  _prev: ActionResult<Redemption> | null,
  formData: FormData,
): Promise<ActionResult<Redemption>> => {
  try {
    const admin = await requireRole('admin');

    const input = PromoValidator.validateRedemptionStatusInput({
      redemptionId: formData.get('redemptionId'),
      status: formData.get('status'),
      note: formData.get('note'),
    });

    const redemption = await setRedemptionStatusService({
      redemptionId: input.redemptionId,
      status: input.status,
      note: input.note,
      actorId: admin.id,
    });

    revalidatePath('/admin/redemptions');
    revalidatePath('/promos');
    revalidatePath('/points');

    await logAudit({
      action: AUDIT_ACTIONS.redemptionStatusUpdated,
      actor: admin,
      entityType: 'redemption',
      entityId: redemption.id,
      detail: describeRedemptionStatus(redemption),
    });

    return ok('REDEMPTION_STATUS_UPDATED', redemption);
  } catch (err: unknown) {
    return toActionResult<Redemption>(err);
  }
};

export default updateRedemptionStatusAction;
