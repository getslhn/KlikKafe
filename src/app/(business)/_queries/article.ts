import { pool } from '@/lib/pg';

import type { Article } from '@/@types/article';

/**
 * Mengambil seluruh artikel untuk admin.
 *
 * @returns daftar artikel, terbaru lebih dulu.
 */
export const listArticles = async (): Promise<Article[]> => {
  const result = await pool.query<Article>(
    `
    SELECT id, title, slug, content, category, status, published_at, author_id,
           created_at, updated_at
      FROM articles
     ORDER BY created_at DESC
    `,
  );

  return result.rows;
};

/**
 * Memeriksa apakah slug artikel sudah dipakai.
 *
 * @param slug - slug yang dicek.
 * @param excludeId - ID artikel yang diabaikan (saat menyunting).
 * @returns `true` bila slug sudah dipakai artikel lain.
 */
export const isSlugTaken = async (slug: string, excludeId?: string | null): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
    SELECT EXISTS(
      SELECT 1 FROM articles WHERE slug = $1 AND ($2::uuid IS NULL OR id <> $2::uuid)
    ) AS exists
    `,
    [slug, excludeId ?? null],
  );

  return result.rows[0]?.exists ?? false;
};
