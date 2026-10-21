import { pool } from '@/lib/pg';

import type { Article } from '@/@types/article';

/**
 * Mengambil daftar artikel yang sudah tayang untuk pelanggan.
 *
 * @returns daftar artikel tayang, terbaru lebih dulu.
 */
export const listPublishedArticles = async (): Promise<Article[]> => {
  const result = await pool.query<Article>(
    `
    SELECT id, title, slug, content, category, status, published_at, author_id,
           created_at, updated_at
      FROM articles
     WHERE status = 'published'
     ORDER BY published_at DESC NULLS LAST, created_at DESC
    `,
  );

  return result.rows;
};

/**
 * Mengambil satu artikel tayang berdasarkan slug.
 *
 * @param slug - slug artikel.
 * @returns artikel, atau `undefined` bila tidak ada atau masih draf.
 */
export const getPublishedArticleBySlug = async (slug: string): Promise<Article | undefined> => {
  const result = await pool.query<Article>(
    `
    SELECT id, title, slug, content, category, status, published_at, author_id,
           created_at, updated_at
      FROM articles
     WHERE slug = $1 AND status = 'published'
    `,
    [slug],
  );

  return result.rows[0];
};
