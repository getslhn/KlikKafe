'use server';

import { revalidatePath } from 'next/cache';

import { describeAnnouncement } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { pool } from '@/lib/pg';
import { requireRole } from '@/lib/session';
import * as ContentValidator from '@/validators/content';

import type { ActionResult } from '@/@types/globals';
import type { Announcement } from '@/@types/announcement';

/**
 * Menyimpan pengumuman baru atau menyunting pengumuman yang sudah ada.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `id`, `title`, `body`, `targetRole`, dan `isActive`.
 * @returns sukses dengan pengumuman yang tersimpan.
 */
const saveAnnouncementAction = async (
  _prev: ActionResult<Announcement> | null,
  formData: FormData,
): Promise<ActionResult<Announcement>> => {
  try {
    const admin = await requireRole('admin');

    const input = ContentValidator.validateAnnouncementInput({
      id: formData.get('id'),
      title: formData.get('title'),
      body: formData.get('body'),
      targetRole: formData.get('targetRole'),
      isActive: formData.get('isActive'),
    });

    const result = input.id
      ? await pool.query<Announcement>(
          `
          UPDATE announcements
             SET title = $2,
                 body = $3,
                 target_role = $4,
                 is_active = $5,
                 updated_at = NOW()
           WHERE id = $1
           RETURNING id, title, body, target_role, is_active, created_by,
                     created_at, updated_at
          `,
          [input.id, input.title, input.body, input.targetRole, input.isActive],
        )
      : await pool.query<Announcement>(
          `
          INSERT INTO announcements (title, body, target_role, is_active, created_by)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id, title, body, target_role, is_active, created_by,
                    created_at, updated_at
          `,
          [input.title, input.body, input.targetRole, input.isActive, admin.id],
        );

    const announcement = result.rows[0];

    if (!announcement) throw new AppError('NOT_FOUND');

    revalidatePath('/admin/announcements');
    revalidatePath('/notifications');

    await logAudit({
      action: AUDIT_ACTIONS.announcementSaved,
      actor: admin,
      entityType: 'announcement',
      entityId: announcement.id,
      detail: describeAnnouncement(announcement),
    });

    return ok('ANNOUNCEMENT_SAVED', announcement);
  } catch (err: unknown) {
    return toActionResult<Announcement>(err);
  }
};

export default saveAnnouncementAction;
