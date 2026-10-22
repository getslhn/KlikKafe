'use server';

import { revalidatePath } from 'next/cache';

import { describePointRule } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { pool } from '@/lib/pg';
import { requireRole } from '@/lib/session';
import * as LoyaltyValidator from '@/validators/loyalty';

import type { ActionResult } from '@/@types/globals';
import type { PointRule } from '@/@types/loyalty';

/**
 * Mengubah nilai poin dan status aktif pada aturan poin.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `code`, `points`, dan `isActive`.
 * @returns sukses dengan aturan poin yang diperbarui.
 */
const updatePointRuleAction = async (
  _prev: ActionResult<PointRule> | null,
  formData: FormData,
): Promise<ActionResult<PointRule>> => {
  try {
    const admin = await requireRole('admin');

    const input = LoyaltyValidator.validatePointRule({
      code: formData.get('code'),
      points: formData.get('points'),
      isActive: formData.get('isActive'),
    });

    const result = await pool.query<PointRule>(
      `
      UPDATE point_rules
         SET points = $2,
             is_active = $3,
             updated_at = NOW()
       WHERE code = $1
       RETURNING id, code, label, points, is_active, created_at, updated_at
      `,
      [input.code, input.points, input.isActive],
    );

    const rule = result.rows[0];

    if (!rule) throw new AppError('NOT_FOUND');

    revalidatePath('/admin/points');

    await logAudit({
      action: AUDIT_ACTIONS.pointRuleUpdated,
      actor: admin,
      entityType: 'point_rule',
      entityId: rule.code,
      detail: describePointRule(rule),
    });

    return ok('POINT_RULE_UPDATED', rule);
  } catch (err: unknown) {
    return toActionResult<PointRule>(err);
  }
};

export default updatePointRuleAction;
