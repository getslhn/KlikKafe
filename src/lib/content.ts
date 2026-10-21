/**
 * Konstanta tampilan untuk pengumuman dan artikel.
 *
 * Murni label, sehingga aman dipakai di server maupun client component.
 */

import type { AnnouncementTarget } from '@/@types/announcement';
import type { ArticleCategory, ArticleStatus } from '@/@types/article';

/** Label tampilan untuk sasaran penerima pengumuman. */
export const ANNOUNCEMENT_TARGET_LABELS: Record<AnnouncementTarget, string> = {
  all: 'Semua',
  admin: 'Admin',
  customer: 'Pelanggan',
};

/** Label tampilan untuk kategori artikel. */
export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  PROMO: 'Promo',
  TIPS: 'Tips',
  CERITA: 'Cerita',
  INFO: 'Info',
};

/** Label tampilan untuk status artikel. */
export const ARTICLE_STATUS_LABELS: Record<ArticleStatus, string> = {
  draft: 'Draf',
  published: 'Tayang',
};

/**
 * Membuat slug artikel dari judulnya.
 *
 * @param title - judul artikel.
 * @returns slug lowercase dengan pemisah tanda hubung.
 */
export const slugify = (title: string): string =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
