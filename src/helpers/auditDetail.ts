/**
 * Penyusun keterangan audit log yang ramah dibaca.
 *
 * Keterangan ditulis dalam bahasa manusia, bukan kode program, supaya admin
 * yang bukan orang teknis tetap paham apa yang terjadi. Contoh:
 * `Meja A4 → Terisi` atau `Booking Budi Santoso (22 Okt 2026, 14:00) → Selesai`.
 *
 * Modul ini murni teks sehingga aman dipakai di server maupun client component.
 */

import * as Datetime from '@/utils/datetime';
import {
  ARTICLE_CATEGORY_LABELS,
  ARTICLE_STATUS_LABELS,
  ANNOUNCEMENT_TARGET_LABELS,
} from '@/helpers/content';
import {
  BOOKING_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  TABLE_STATUS_LABELS,
} from '@/helpers/catalogStatus';
import { REDEMPTION_STATUS_LABELS } from '@/helpers/promoStatus';

import type { AnnouncementTarget } from '@/@types/announcement';
import type { ArticleCategory, ArticleStatus } from '@/@types/article';
import type { BookingStatus, OrderStatus, TableStatus } from '@/@types/catalog';
import type { RedemptionStatus } from '@/@types/promo';

/**
 * Menyusun keterangan perubahan status meja.
 *
 * @param table - meja yang diperbarui.
 * @returns keterangan ramah, contoh: `Meja A4 → Terisi`.
 */
export const describeTableStatus = (table: { code: string; status: TableStatus }): string =>
  `Meja ${table.code} → ${TABLE_STATUS_LABELS[table.status]}`;

/**
 * Menyusun keterangan perubahan status booking.
 *
 * @param booking - booking yang diperbarui.
 * @returns keterangan ramah, contoh: `Booking Budi Santoso (22 Okt 2026, 14:00) → Selesai`.
 */
export const describeBookingStatus = (booking: {
  customer_name: string;
  booking_date: string | Date;
  booking_time: string;
  status: BookingStatus;
}): string =>
  `Booking ${booking.customer_name} (${Datetime.formatDateOnly(booking.booking_date)}, ${Datetime.formatTime(
    booking.booking_time,
  )}) → ${BOOKING_STATUS_LABELS[booking.status]}`;

/**
 * Menyusun keterangan perubahan status pesanan.
 *
 * @param order - pesanan yang diperbarui.
 * @returns keterangan ramah, contoh: `Pesanan ORD-001 → Disiapkan (sudah dibayar)`.
 */
export const describeOrderStatus = (order: {
  order_number: string;
  status: OrderStatus;
  is_paid: boolean;
}): string =>
  `Pesanan ${order.order_number} → ${ORDER_STATUS_LABELS[order.status]} (${
    order.is_paid ? 'sudah dibayar' : 'belum dibayar'
  })`;

/**
 * Menyusun keterangan perubahan status penukaran promo.
 *
 * @param redemption - penukaran yang diperbarui.
 * @returns keterangan ramah, contoh: `Penukaran promo "Kopi Gratis" → Selesai`.
 */
export const describeRedemptionStatus = (redemption: {
  promo_name: string;
  status: RedemptionStatus;
}): string =>
  `Penukaran promo "${redemption.promo_name}" → ${REDEMPTION_STATUS_LABELS[redemption.status]}`;

/**
 * Menyusun keterangan penukaran promo oleh pelanggan.
 *
 * @param redemption - penukaran promo.
 * @returns keterangan ramah, contoh: `Promo "Kopi Gratis" ditukar dengan 100 poin`.
 */
export const describePromoRedemption = (redemption: {
  promo_name: string;
  points_cost: number;
}): string => `Promo "${redemption.promo_name}" ditukar dengan ${redemption.points_cost} poin`;

/**
 * Menyusun keterangan perubahan ketersediaan item menu.
 *
 * @param itemName - nama item menu.
 * @param isAvailable - apakah item masih bisa dipesan.
 * @returns keterangan ramah, contoh: `Item menu "Kopi Susu" → Habis`.
 */
export const describeItemAvailability = (itemName: string, isAvailable: boolean): string =>
  `Item menu "${itemName}" → ${isAvailable ? 'Tersedia' : 'Habis'}`;

/**
 * Menyusun keterangan perubahan aturan poin.
 *
 * @param rule - aturan poin yang diperbarui.
 * @returns keterangan ramah, contoh: `Aturan poin "Poin per transaksi" → 10 poin (aktif)`.
 */
export const describePointRule = (rule: {
  label: string;
  points: number;
  is_active: boolean;
}): string =>
  `Aturan poin "${rule.label}" → ${rule.points} poin (${rule.is_active ? 'aktif' : 'nonaktif'})`;

/**
 * Menyusun keterangan penyesuaian poin pelanggan.
 *
 * @param points - jumlah poin yang ditambahkan atau dikurangi.
 * @param description - alasan penyesuaian.
 * @returns keterangan ramah, contoh: `Poin pelanggan +20 poin (Bonus launch)`.
 */
export const describePointsAdjustment = (points: number, description: string): string =>
  `Poin pelanggan ${points > 0 ? '+' : ''}${points} poin (${description})`;

/**
 * Menyusun keterangan penyimpanan pengumuman.
 *
 * @param announcement - pengumuman yang tersimpan.
 * @returns keterangan ramah, contoh: `Pengumuman "Promo kopi" untuk Pelanggan (aktif)`.
 */
export const describeAnnouncement = (announcement: {
  title: string;
  target_role: AnnouncementTarget;
  is_active: boolean;
}): string =>
  `Pengumuman "${announcement.title}" untuk ${
    ANNOUNCEMENT_TARGET_LABELS[announcement.target_role]
  } (${announcement.is_active ? 'aktif' : 'nonaktif'})`;

/**
 * Menyusun keterangan penyimpanan artikel.
 *
 * @param article - artikel yang tersimpan.
 * @returns keterangan ramah, contoh: `Artikel "Tips menyeduh" — Tayang (kategori Tips)`.
 */
export const describeArticle = (article: {
  title: string;
  category: ArticleCategory;
  status: ArticleStatus;
}): string =>
  `Artikel "${article.title}" — ${ARTICLE_STATUS_LABELS[article.status]} (kategori ${
    ARTICLE_CATEGORY_LABELS[article.category]
  })`;

/**
 * Menyusun keterangan penyimpanan promo.
 *
 * @param promo - promo yang tersimpan.
 * @returns keterangan ramah, contoh: `Promo "Kopi Gratis" — 100 poin, stok 10 (aktif)`.
 */
export const describePromo = (promo: {
  name: string;
  points_cost: number;
  stock: number;
  is_active: boolean;
}): string =>
  `Promo "${promo.name}" — ${promo.points_cost} poin, stok ${promo.stock} (${
    promo.is_active ? 'aktif' : 'nonaktif'
  })`;

/**
 * Menyusun keterangan penyimpanan meja.
 *
 * @param table - meja yang tersimpan.
 * @returns keterangan ramah, contoh: `Meja A4 — 4 kursi`.
 */
export const describeTable = (table: { code: string; capacity: number }): string =>
  `Meja ${table.code} — ${table.capacity} kursi`;

/**
 * Menyusun keterangan penyimpanan item menu.
 *
 * @param item - item menu yang tersimpan.
 * @returns keterangan ramah, contoh: `Item menu "Kopi Susu" — kategori Kopi`.
 */
export const describeMenuItem = (item: { name: string; category_name: string }): string =>
  `Item menu "${item.name}" — kategori ${item.category_name}`;

/**
 * Menyusun keterangan pembuatan pelanggan baru.
 *
 * @param customer - pelanggan yang dibuat.
 * @returns keterangan ramah, contoh: `Pelanggan baru: Budi Santoso (0812-3456)`.
 */
export const describeCustomer = (customer: { name: string; phone: string }): string =>
  `Pelanggan baru: ${customer.name} (${customer.phone})`;

/**
 * Menyusun keterangan pembuatan pesanan manual.
 *
 * @param order - pesanan manual yang dibuat.
 * @returns keterangan ramah, contoh: `Pesanan manual ORD-001 untuk Budi Santoso`.
 */
export const describeManualOrder = (order: {
  order_number: string;
  customer_name: string;
}): string => `Pesanan manual ${order.order_number} untuk ${order.customer_name}`;

/**
 * Menyusun keterangan perubahan tampilan papan peringkat.
 *
 * @param isVisible - apakah papan peringkat ditampilkan.
 * @returns keterangan ramah.
 */
export const describeLeaderboard = (isVisible: boolean): string =>
  isVisible ? 'Papan peringkat ditampilkan' : 'Papan peringkat disembunyikan';

/** Label status baku yang dipakai di seluruh audit log. */
const AUDIT_STATUS_LABELS: Record<string, string> = {
  ...TABLE_STATUS_LABELS,
  ...BOOKING_STATUS_LABELS,
  ...ORDER_STATUS_LABELS,
  ...REDEMPTION_STATUS_LABELS,
};

/** Nama bulan singkat dalam bahasa Indonesia. */
const MONTH_LABELS: Record<string, string> = {
  Jan: 'Jan',
  Feb: 'Feb',
  Mar: 'Mar',
  Apr: 'Apr',
  May: 'Mei',
  Jun: 'Jun',
  Jul: 'Jul',
  Aug: 'Agu',
  Sep: 'Sep',
  Oct: 'Okt',
  Nov: 'Nov',
  Dec: 'Des',
};

/**
 * Memisahkan keterangan lama yang memakai panah ASCII (`->`).
 *
 * @param text - keterangan lama.
 * @returns subjek di kiri panah dan sisa keterangan di kanan panah.
 */
const splitLegacy = (text: string): { subject: string; rest: string } => {
  const index = text.indexOf(' -> ');

  if (index < 0) return { subject: '', rest: '' };

  return { subject: text.slice(0, index).trim(), rest: text.slice(index + 4).trim() };
};

/**
 * Mengambil kata pertama dari potongan teks.
 *
 * @param text - teks sumber.
 * @returns kata pertama tanpa spasi.
 */
const firstWord = (text: string): string => {
  const match = /^([A-Za-z0-9+-]+)/.exec(text);

  return match?.[1] ?? '';
};

/**
 * Mengambil isi di dalam kurung terakhir.
 *
 * @param text - teks sumber.
 * @returns isi kurung tanpa tanda kurung.
 */
const insideParenthesis = (text: string): string => {
  const start = text.indexOf('(');
  const end = text.lastIndexOf(')');

  if (start < 0 || end <= start) return '';

  return text.slice(start + 1, end).trim();
};

/**
 * Mengubah tanggal bawaan JavaScript menjadi tanggal lokal.
 *
 * Tanggal bawaan JavaScript ditulis sebagai `Thu Oct 22 2026 00:00:00 GMT+0700`,
 * jadi tanggal bisa ditemukan dalam dua bentuk: dengan atau tanpa nama hari.
 *
 * @param text - cuplikan teks tanggal.
 * @returns tanggal lokal, contoh: `22 Okt 2026`.
 */
const parseLegacyDate = (text: string): string => {
  const short = /(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/.exec(text);
  const withWeekday = /([A-Za-z]{3})\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})/.exec(text);

  if (short) {
    const day = short[1] ?? '';
    const month = short[2] ?? '';
    const year = short[3] ?? '';

    return `${day} ${MONTH_LABELS[month] ?? month} ${year}`;
  }

  if (withWeekday) {
    const month = withWeekday[2] ?? '';
    const day = withWeekday[3] ?? '';
    const year = withWeekday[4] ?? '';

    return `${day} ${MONTH_LABELS[month] ?? month} ${year}`;
  }

  return '';
};

/**
 * Mengambil jam dari cuplikan teks keterangan lama.
 *
 * @param text - cuplikan teks.
 * @returns jam lokal, contoh: `14:00`.
 */
const parseLegacyTime = (text: string): string => {
  const match = /(\d{1,2}:\d{2})(?::\d{2})?\s*$/.exec(text);

  return match?.[1] ?? '';
};

/**
 * Menyesuaikan keterangan pembayaran lama ke istilah yang sama.
 *
 * @param text - keterangan pembayaran lama.
 * @returns keterangan pembayaran yang mudah dibaca.
 */
const legacyPayment = (text: string): string => {
  if (text === 'lunas') return 'sudah dibayar';
  if (text === 'belum lunas') return 'belum dibayar';

  return text;
};

/**
 * Mengubah keterangan audit lama menjadi kalimat yang ramah dibaca.
 *
 * Keterangan lama masih memakai kode program, contoh `A4 -> available`.
 * Keterangan yang sudah ditulis dalam bahasa manusia tidak diubah lagi.
 *
 * @param action - kode aktivitas, sama dengan `AUDIT_ACTIONS`.
 * @param detail - keterangan yang tersimpan di audit log.
 * @returns keterangan yang mudah dibaca admin.
 */
export const humanizeAuditDetail = (action: string, detail: string): string => {
  const text = detail.trim();

  if (!text) return detail;
  if (text.includes('→')) return text;

  switch (action) {
    case 'table.status_updated': {
      const { subject, rest } = splitLegacy(text);
      const status = firstWord(rest);

      if (!subject || !status) return text;

      return `Meja ${subject} → ${AUDIT_STATUS_LABELS[status] ?? status}`;
    }

    case 'booking.status_updated': {
      const { subject, rest } = splitLegacy(text);
      const status = firstWord(rest);

      if (!subject || !status) return text;

      const extra = insideParenthesis(rest);
      const schedule = [parseLegacyDate(extra), parseLegacyTime(extra)].filter(Boolean).join(', ');
      const label = AUDIT_STATUS_LABELS[status] ?? status;

      return schedule
        ? `Booking ${subject} (${schedule}) → ${label}`
        : `Booking ${subject} → ${label}`;
    }

    case 'order.status_updated': {
      const { subject, rest } = splitLegacy(text);
      const status = firstWord(rest);

      if (!subject || !status) return text;

      const payment = legacyPayment(insideParenthesis(rest));

      return `Pesanan ${subject} → ${AUDIT_STATUS_LABELS[status] ?? status}${
        payment ? ` (${payment})` : ''
      }`;
    }

    case 'promo.redemption_status_updated': {
      const { subject, rest } = splitLegacy(text);
      const status = firstWord(rest);

      if (!subject || !status) return text;

      return `Penukaran promo "${subject}" → ${AUDIT_STATUS_LABELS[status] ?? status}`;
    }

    case 'points.rule_updated': {
      const { subject, rest } = splitLegacy(text);
      const points = firstWord(rest);

      if (!subject || !points) return text;

      const extra = insideParenthesis(rest);

      return `Aturan poin "${subject}" → ${points} poin${extra ? ` (${extra})` : ''}`;
    }

    case 'menu.availability_toggled': {
      const { rest } = splitLegacy(text);
      const status = firstWord(rest);

      if (!status) return text;

      return `Item menu → ${status === 'tersedia' ? 'Tersedia' : 'Habis'}`;
    }

    case 'points.adjusted': {
      const match = /^([+-]?\d+)\s*poin\s*-\s*(.*)$/.exec(text);

      if (!match) return text;

      return `Poin pelanggan ${match[1]} poin (${match[2]})`;
    }

    case 'announcement.saved': {
      const match = /^(.*?)\s*\((all|admin|customer)\)$/.exec(text);

      if (!match) return text;

      const title = match[1]?.trim() ?? '';
      const target = (match[2] ?? 'all') as AnnouncementTarget;

      return `Pengumuman "${title}" untuk ${ANNOUNCEMENT_TARGET_LABELS[target]}`;
    }

    case 'article.saved': {
      const match = /^(.*?)\s*\((draft|published)\)$/.exec(text);

      if (!match) return text;

      const title = match[1]?.trim() ?? '';
      const status = (match[2] ?? 'draft') as ArticleStatus;

      return `Artikel "${title}" — ${ARTICLE_STATUS_LABELS[status]}`;
    }

    case 'menu.item_saved': {
      const match = /^(.*?)\s*\((.*)\)$/.exec(text);

      if (!match) return text;

      return `Item menu "${match[1]?.trim()}" — kategori ${match[2]}`;
    }

    case 'promo.saved': {
      const match = /^(.*?)\s*\((.*)\)$/.exec(text);

      if (!match) return text;

      return `Promo "${match[1]?.trim()}" — ${match[2]}`;
    }

    case 'promo.redeemed': {
      const match = /^(.*?)\s*\((.*)\)$/.exec(text);

      if (!match) return text;

      return `Promo "${match[1]?.trim()}" ditukar dengan ${match[2]}`;
    }

    case 'order.manual_created': {
      const match = /^(.*?)\s*\((.*)\)$/.exec(text);

      if (!match) return text;

      return `Pesanan manual ${match[1]?.trim()} untuk ${match[2]}`;
    }

    case 'customer.created':
      return `Pelanggan baru: ${text}`;

    default:
      return text;
  }
};
