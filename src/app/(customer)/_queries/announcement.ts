import { pool } from '@/lib/pg';

import type { AnnouncementView } from '@/@types/announcement';

/**
 * Mengambil pengumuman aktif untuk satu pengguna.
 *
 * Pengumuman dengan sasaran `all` tampil untuk semua pengguna, sedangkan
 * pengumuman khusus hanya tampil untuk sasarannya. Pengumuman yang sudah
 * dibaca ditandai lewat tabel `announcement_reads`.
 *
 * @param userId - ID pengguna.
 * @param role - peran pengguna (`admin` atau `customer`).
 * @returns daftar pengumuman terbaru.
 */
export const listAnnouncementsForUser = async (
  userId: string,
  role: 'admin' | 'customer',
): Promise<AnnouncementView[]> => {
  const result = await pool.query<AnnouncementView>(
    `
    SELECT a.id, a.title, a.body, a.target_role, a.is_active, a.created_by,
           a.created_at, a.updated_at, (r.announcement_id IS NOT NULL) AS is_read
      FROM announcements a
      LEFT JOIN announcement_reads r
        ON r.announcement_id = a.id AND r.user_id = $1
     WHERE a.is_active = TRUE
       AND (a.target_role = 'all' OR a.target_role = $2)
     ORDER BY a.created_at DESC
    `,
    [userId, role],
  );

  return result.rows;
};

/**
 * Menghitung jumlah pengumuman yang belum dibaca pengguna.
 *
 * @param userId - ID pengguna.
 * @param role - peran pengguna (`admin` atau `customer`).
 * @returns jumlah pengumuman belum dibaca.
 */
export const countUnreadAnnouncements = async (
  userId: string,
  role: 'admin' | 'customer',
): Promise<number> => {
  const result = await pool.query<{ total: number }>(
    `
    SELECT COUNT(*)::int AS total
      FROM announcements a
      LEFT JOIN announcement_reads r
        ON r.announcement_id = a.id AND r.user_id = $1
     WHERE a.is_active = TRUE
       AND (a.target_role = 'all' OR a.target_role = $2)
       AND r.announcement_id IS NULL
    `,
    [userId, role],
  );

  return result.rows[0]?.total ?? 0;
};
