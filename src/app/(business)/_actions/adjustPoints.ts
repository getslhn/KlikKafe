'use server';

import { revalidatePath } from 'next/cache';

import { describePointsAdjustment } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { withTransaction } from '@/lib/pg';
import { adjustPoints } from '@/services/pointLedger';
import { requireRole } from '@/lib/session';
import * as LoyaltyQuery from '@/app/(business)/_queries/loyalty';
import * as LoyaltyValidator from '@/validators/loyalty';

import type { ActionResult } from '@/@types/globals';

/**
 * Menambah atau mengurangi poin pelanggan secara manual.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `userId`, `points`, dan `description`.
 * @returns sukses bila poin tercatat; gagal bila pelanggan tidak ada.
 */
const adjustPointsAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const admin = await requireRole('admin');

    const input = LoyaltyValidator.validateAdjustPoints({
      userId: formData.get('userId'),
      points: formData.get('points'),
      description: formData.get('description'),
    });

    const isCustomer = await LoyaltyQuery.isCustomer(input.userId);

    if (!isCustomer) throw new AppError('NOT_FOUND');

    await withTransaction(async (client) => {
      await adjustPoints(client, {
        userId: input.userId,
        points: input.points,
        description: input.description,
        createdBy: admin.id,
      });
    });

    revalidatePath('/admin/points');
    revalidatePath('/points');

    await logAudit({
      action: AUDIT_ACTIONS.pointsAdjusted,
      actor: admin,
      entityType: 'customer',
      entityId: input.userId,
      detail: describePointsAdjustment(input.points, input.description),
    });

    return ok('POINTS_ADJUSTED');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default adjustPointsAction;
