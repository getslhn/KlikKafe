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
 * Label tampilan untuk kode aktivitas pada audit log.
 *
 * Key memakai kode aktivitas yang sama dengan `AUDIT_ACTIONS` di
 * `@/lib/audit`. Kode yang belum terdaftar ditampilkan apa adanya.
 */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  'order.status_updated': 'Status pesanan diubah',
  'order.manual_created': 'Pesanan manual dibuat',
  'customer.created': 'Pelanggan baru dibuat',
  'menu.item_saved': 'Item menu disimpan',
  'menu.availability_toggled': 'Ketersediaan menu diubah',
  'table.saved': 'Meja disimpan',
  'table.status_updated': 'Status meja diperbarui',
  'booking.status_updated': 'Status booking diubah',
  'points.adjusted': 'Poin pelanggan disesuaikan',
  'points.rule_updated': 'Aturan poin diperbarui',
  'promo.saved': 'Promo disimpan',
  'promo.redeemed': 'Promo ditukar pelanggan',
  'promo.redemption_status_updated': 'Status penukaran diubah',
  'announcement.saved': 'Pengumuman disimpan',
  'article.saved': 'Artikel disimpan',
  'leaderboard.toggled': 'Papan peringkat diubah',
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
