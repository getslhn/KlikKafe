import { AppError } from '@/helpers/appError';
import * as UserInput from '@/validators/inputs/user';

import type { AnnouncementInput } from '@/@types/announcement';
import type { ArticleInput } from '@/@types/article';

/** Batas panjang isi pengumuman. */
const MAX_ANNOUNCEMENT_BODY = 2000;

/** Batas panjang isi artikel. */
const MAX_ARTICLE_CONTENT = 5000;

/**
 * Memvalidasi input simpan pengumuman oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `AnnouncementInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateAnnouncementInput = (input: unknown): AnnouncementInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const id = source['id'] ? String(source['id']) : null;
  const title = String(source['title'] ?? '').trim();
  const body = String(source['body'] ?? '').trim();
  const targetRole = String(source['targetRole'] ?? 'customer');

  if (id) {
    const idError = UserInput.validateId(id);

    if (idError) fieldErrors['id'] = idError;
  }

  if (title.length < 3) fieldErrors['title'] = 'Judul minimal 3 karakter.';
  if (title.length > 150) fieldErrors['title'] = 'Judul maksimal 150 karakter.';

  if (body.length < 5) fieldErrors['body'] = 'Isi pengumuman minimal 5 karakter.';
  if (body.length > MAX_ANNOUNCEMENT_BODY) {
    fieldErrors['body'] = `Isi pengumuman maksimal ${MAX_ANNOUNCEMENT_BODY} karakter.`;
  }

  if (targetRole !== 'all' && targetRole !== 'admin' && targetRole !== 'customer') {
    fieldErrors['targetRole'] = 'Sasaran pengumuman tidak valid.';
  }

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    id,
    title,
    body,
    targetRole: targetRole as AnnouncementInput['targetRole'],
    isActive: source['isActive'] === true || source['isActive'] === 'true',
  };
};

/**
 * Memvalidasi input simpan artikel oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `ArticleInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateArticleInput = (input: unknown): ArticleInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const id = source['id'] ? String(source['id']) : null;
  const title = String(source['title'] ?? '').trim();
  const content = String(source['content'] ?? '').trim();
  const category = String(source['category'] ?? 'INFO');
  const status = String(source['status'] ?? 'draft');

  if (id) {
    const idError = UserInput.validateId(id);

    if (idError) fieldErrors['id'] = idError;
  }

  if (title.length < 3) fieldErrors['title'] = 'Judul minimal 3 karakter.';
  if (title.length > 150) fieldErrors['title'] = 'Judul maksimal 150 karakter.';

  if (content.length < 10) fieldErrors['content'] = 'Isi artikel minimal 10 karakter.';
  if (content.length > MAX_ARTICLE_CONTENT) {
    fieldErrors['content'] = `Isi artikel maksimal ${MAX_ARTICLE_CONTENT} karakter.`;
  }

  if (!['PROMO', 'TIPS', 'CERITA', 'INFO'].includes(category)) {
    fieldErrors['category'] = 'Kategori artikel tidak valid.';
  }

  if (status !== 'draft' && status !== 'published') {
    fieldErrors['status'] = 'Status artikel tidak valid.';
  }

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    id,
    title,
    content,
    category: category as ArticleInput['category'],
    status: status as ArticleInput['status'],
  };
};
