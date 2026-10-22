'use server';

import { revalidatePath } from 'next/cache';

import { describePromoRedemption } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { redeemPromo as redeemPromoService } from '@/services/promos';
import { requireRole } from '@/lib/session';
import * as UserInput from '@/validators/inputs/user';

import type { ActionResult } from '@/@types/globals';
import type { Redemption } from '@/@types/promo';

/**
 * Menukar promo dengan poin pelanggan.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `promoId`.
 * @returns sukses dengan penukaran yang dibuat; gagal bila poin atau stok kurang.
 */
const redeemPromoAction = async (
  _prev: ActionResult<Redemption> | null,
  formData: FormData,
): Promise<ActionResult<Redemption>> => {
  try {
    const user = await requireRole('customer');

    const promoId = String(formData.get('promoId') ?? '');
    const promoIdError = UserInput.validateId(promoId);

    if (promoIdError) throw new AppError('VALIDATION', { promoId: promoIdError });

    const redemption = await redeemPromoService({ userId: user.id, promoId });

    revalidatePath('/promos');
    revalidatePath('/points');
    revalidatePath('/admin/promos');
    revalidatePath('/admin/redemptions');

    await logAudit({
      action: AUDIT_ACTIONS.promoRedeemed,
      actor: user,
      entityType: 'redemption',
      entityId: redemption.id,
      detail: describePromoRedemption(redemption),
    });

    return ok('PROMO_REDEEMED', redemption);
  } catch (err: unknown) {
    return toActionResult<Redemption>(err);
  }
};

export default redeemPromoAction;
