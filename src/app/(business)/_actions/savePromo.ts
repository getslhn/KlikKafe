'use server';

import { revalidatePath } from 'next/cache';

import { describePromo } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { pool } from '@/lib/pg';
import { requireRole } from '@/lib/session';
import * as PromoValidator from '@/validators/promo';

import type { ActionResult } from '@/@types/globals';
import type { Promo } from '@/@types/promo';

/**
 * Menyimpan promo baru atau menyunting promo yang sudah ada.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `id`, `name`, `description`, `pointsCost`, `stock`, `isActive`.
 * @returns sukses dengan promo yang tersimpan.
 */
const savePromoAction = async (
  _prev: ActionResult<Promo> | null,
  formData: FormData,
): Promise<ActionResult<Promo>> => {
  try {
    const admin = await requireRole('admin');

    const input = PromoValidator.validatePromoInput({
      id: formData.get('id'),
      name: formData.get('name'),
      description: formData.get('description'),
      pointsCost: formData.get('pointsCost'),
      stock: formData.get('stock'),
      isActive: formData.get('isActive'),
    });

    const result = input.id
      ? await pool.query<Promo>(
          `
          UPDATE promos
             SET name = $2,
                 description = $3,
                 points_cost = $4,
                 stock = $5,
                 is_active = $6,
                 updated_at = NOW()
           WHERE id = $1
           RETURNING id, name, description, points_cost, stock, is_active,
                     created_at, updated_at
          `,
          [input.id, input.name, input.description, input.pointsCost, input.stock, input.isActive],
        )
      : await pool.query<Promo>(
          `
          INSERT INTO promos (name, description, points_cost, stock, is_active)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id, name, description, points_cost, stock, is_active,
                    created_at, updated_at
          `,
          [input.name, input.description, input.pointsCost, input.stock, input.isActive],
        );

    const promo = result.rows[0];

    if (!promo) throw new AppError('NOT_FOUND');

    revalidatePath('/admin/promos');
    revalidatePath('/promos');

    await logAudit({
      action: AUDIT_ACTIONS.promoSaved,
      actor: admin,
      entityType: 'promo',
      entityId: promo.id,
      detail: describePromo(promo),
    });

    return ok('PROMO_SAVED', promo);
  } catch (err: unknown) {
    return toActionResult<Promo>(err);
  }
};

export default savePromoAction;
