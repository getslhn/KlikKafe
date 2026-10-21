import { pool } from '@/lib/pg';

import type { Announcement } from '@/@types/announcement';

/**
 * Mengambil seluruh pengumuman untuk admin.
 *
 * @returns daftar pengumuman, terbaru lebih dulu.
 */
export const listAnnouncements = async (): Promise<Announcement[]> => {
  const result = await pool.query<Announcement>(
    `
    SELECT id, title, body, target_role, is_active, created_by, created_at, updated_at
      FROM announcements
     ORDER BY created_at DESC
    `,
  );

  return result.rows;
};
