'use server';

import { revalidatePath } from 'next/cache';

import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { pool } from '@/lib/pg';
import { requireRole } from '@/lib/session';
import * as UserInput from '@/validators/inputs/user';

import type { ActionResult } from '@/@types/globals';

/**
 * Menandai pengumuman sebagai sudah dibaca.
 *
 * Bila `announcementId` tidak diisi, semua pengumuman aktif pengguna
 * ditandai sudah dibaca sekaligus.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `announcementId` (opsional).
 * @returns sukses bila penandaan baca tersimpan.
 */
const markAnnouncementReadAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const user = await requireRole('customer');

    const announcementId = String(formData.get('announcementId') ?? '').trim();

    if (announcementId) {
      const idError = UserInput.validateId(announcementId);

      if (idError) throw new AppError('VALIDATION', { announcementId: idError });

      await pool.query(
        `
        INSERT INTO announcement_reads (announcement_id, user_id)
        VALUES ($1, $2)
        ON CONFLICT (announcement_id, user_id) DO NOTHING
        `,
        [announcementId, user.id],
      );
    } else {
      await pool.query(
        `
        INSERT INTO announcement_reads (announcement_id, user_id)
        SELECT a.id, $1
          FROM announcements a
         WHERE a.is_active = TRUE
           AND (a.target_role = 'all' OR a.target_role = 'customer')
        ON CONFLICT (announcement_id, user_id) DO NOTHING
        `,
        [user.id],
      );
    }

    revalidatePath('/notifications');
    revalidatePath('/');

    return ok('ANNOUNCEMENTS_READ');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default markAnnouncementReadAction;
