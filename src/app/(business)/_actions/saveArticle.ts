'use server';

import { revalidatePath } from 'next/cache';

import { describeArticle } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AppError } from '@/helpers/appError';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { slugify } from '@/helpers/content';
import { pool } from '@/lib/pg';
import { requireRole } from '@/lib/session';
import * as ContentValidator from '@/validators/content';
import * as ArticleQuery from '@/app/(business)/_queries/article';

import type { ActionResult } from '@/@types/globals';
import type { Article } from '@/@types/article';

/**
 * Membuat slug unik untuk artikel.
 *
 * @param title - judul artikel.
 * @param excludeId - ID artikel yang diabaikan (saat menyunting).
 * @returns slug yang belum dipakai artikel lain.
 */
const buildUniqueSlug = async (title: string, excludeId: string | null): Promise<string> => {
  const base = slugify(title) || 'artikel';

  if (!(await ArticleQuery.isSlugTaken(base, excludeId))) return base;

  let suffix = 2;

  while (await ArticleQuery.isSlugTaken(`${base}-${suffix}`, excludeId)) suffix += 1;

  return `${base}-${suffix}`;
};

/**
 * Menyimpan artikel baru atau menyunting artikel yang sudah ada.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `id`, `title`, `content`, `category`, dan `status`.
 * @returns sukses dengan artikel yang tersimpan.
 */
const saveArticleAction = async (
  _prev: ActionResult<Article> | null,
  formData: FormData,
): Promise<ActionResult<Article>> => {
  try {
    const admin = await requireRole('admin');

    const input = ContentValidator.validateArticleInput({
      id: formData.get('id'),
      title: formData.get('title'),
      content: formData.get('content'),
      category: formData.get('category'),
      status: formData.get('status'),
    });

    const slug = await buildUniqueSlug(input.title, input.id);

    const result = input.id
      ? await pool.query<Article>(
          `
          UPDATE articles
             SET title = $2,
                 slug = $3,
                 content = $4,
                 category = $5,
                 status = $6,
                 published_at = CASE
                   WHEN $6::varchar = 'published' AND published_at IS NULL THEN NOW()
                   ELSE published_at
                 END,
                 updated_at = NOW()
           WHERE id = $1
           RETURNING id, title, slug, content, category, status, published_at,
                     author_id, created_at, updated_at
          `,
          [input.id, input.title, slug, input.content, input.category, input.status],
        )
      : await pool.query<Article>(
          `
          INSERT INTO articles (title, slug, content, category, status, published_at, author_id)
          VALUES ($1, $2, $3, $4, $5, CASE WHEN $5::varchar = 'published' THEN NOW() ELSE NULL END, $6)
          RETURNING id, title, slug, content, category, status, published_at,
                    author_id, created_at, updated_at
          `,
          [input.title, slug, input.content, input.category, input.status, admin.id],
        );

    const article = result.rows[0];

    if (!article) throw new AppError('NOT_FOUND');

    revalidatePath('/admin/articles');
    revalidatePath('/articles');

    await logAudit({
      action: AUDIT_ACTIONS.articleSaved,
      actor: admin,
      entityType: 'article',
      entityId: article.id,
      detail: describeArticle(article),
    });

    return ok('ARTICLE_SAVED', article);
  } catch (err: unknown) {
    return toActionResult<Article>(err);
  }
};

export default saveArticleAction;
