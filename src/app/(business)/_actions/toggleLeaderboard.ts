'use server';

import { revalidatePath } from 'next/cache';

import { describeLeaderboard } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { SETTING_KEYS, setSetting } from '@/services/settings';
import { requireRole } from '@/lib/session';

import type { ActionResult } from '@/@types/globals';

/**
 * Menyalakan atau mematikan papan peringkat poin.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `isVisible` bernilai `true` atau `false`.
 * @returns sukses dengan status visibilitas terbaru.
 */
const toggleLeaderboardAction = async (
  _prev: ActionResult<boolean> | null,
  formData: FormData,
): Promise<ActionResult<boolean>> => {
  try {
    const admin = await requireRole('admin');

    const isVisible = formData.get('isVisible') === 'true';

    await setSetting(SETTING_KEYS.leaderboardVisible, isVisible ? 'true' : 'false');

    revalidatePath('/admin/leaderboard');
    revalidatePath('/leaderboard');

    await logAudit({
      action: AUDIT_ACTIONS.leaderboardToggled,
      actor: admin,
      entityType: 'setting',
      entityId: SETTING_KEYS.leaderboardVisible,
      detail: describeLeaderboard(isVisible),
    });

    return ok('LEADERBOARD_UPDATED', isVisible);
  } catch (err: unknown) {
    return toActionResult<boolean>(err);
  }
};

export default toggleLeaderboardAction;
