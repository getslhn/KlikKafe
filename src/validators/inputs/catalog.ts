/**
 * Validasi field katalog (menu, pesanan, booking, meja).
 * Murni per-field: tidak menyentuh database.
 */

import type { BookingStatus, OrderStatus, TableStatus } from '@/@types/catalog';

/**
 * Memeriksa catatan bebas (catatan item, catatan pesanan).
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateNotes = (value: unknown): string | undefined => {
  if (value === undefined || value === null || value === '') return undefined;

  if (typeof value !== 'string') return 'Catatan harus berupa teks.';

  if (value.trim().length > 200) return 'Catatan maksimal 200 karakter.';

  return undefined;
};

/**
 * Memeriksa jumlah item.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateQuantity = (value: unknown): string | undefined => {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) return 'Jumlah harus berupa angka.';
  if (parsed < 1) return 'Jumlah minimal 1.';
  if (parsed > 50) return 'Jumlah maksimal 50.';

  return undefined;
};

/**
 * Memeriksa harga dalam rupiah.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validatePrice = (value: unknown): string | undefined => {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) return 'Harga harus berupa angka.';
  if (parsed < 0) return 'Harga tidak boleh negatif.';
  if (parsed > 100_000_000) return 'Harga terlalu besar.';

  return undefined;
};

/**
 * Memeriksa jumlah orang pada booking.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validatePartySize = (value: unknown): string | undefined => {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) return 'Jumlah orang harus berupa angka.';
  if (parsed < 1) return 'Jumlah orang minimal 1.';
  if (parsed > 20) return 'Jumlah orang maksimal 20.';

  return undefined;
};

/**
 * Memeriksa kapasitas meja.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateCapacity = (value: unknown): string | undefined => {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) return 'Kapasitas harus berupa angka.';
  if (parsed < 1) return 'Kapasitas minimal 1.';
  if (parsed > 50) return 'Kapasitas maksimal 50.';

  return undefined;
};

/**
 * Memeriksa kode meja.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateTableCode = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Kode meja harus berupa teks.';

  const trimmed = value.trim().toUpperCase();

  if (trimmed.length < 1) return 'Kode meja wajib diisi.';
  if (trimmed.length > 20) return 'Kode meja maksimal 20 karakter.';
  if (!/^[A-Z0-9-]+$/.test(trimmed)) return 'Kode meja hanya boleh huruf, angka, dan strip.';

  return undefined;
};

/**
 * Memeriksa status pesanan.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateOrderStatus = (value: unknown): string | undefined => {
  const allowed: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];

  if (typeof value !== 'string' || !allowed.includes(value as OrderStatus)) {
    return 'Status pesanan tidak valid.';
  }

  return undefined;
};

/**
 * Memeriksa status booking.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateBookingStatus = (value: unknown): string | undefined => {
  const allowed: BookingStatus[] = ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'];

  if (typeof value !== 'string' || !allowed.includes(value as BookingStatus)) {
    return 'Status booking tidak valid.';
  }

  return undefined;
};

/**
 * Memeriksa status meja.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateTableStatus = (value: unknown): string | undefined => {
  const allowed: TableStatus[] = ['available', 'reserved', 'occupied'];

  if (typeof value !== 'string' || !allowed.includes(value as TableStatus)) {
    return 'Status meja tidak valid.';
  }

  return undefined;
};

/**
 * Memeriksa tanggal booking (format YYYY-MM-DD).
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateBookingDate = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Tanggal harus berupa teks.';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Format tanggal harus YYYY-MM-DD.';

  const parsed = new Date(`${value}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return 'Tanggal tidak valid.';

  return undefined;
};

/**
 * Memeriksa jam booking (format HH:MM).
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateBookingTime = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Jam harus berupa teks.';

  if (!/^\d{2}:\d{2}$/.test(value)) return 'Format jam harus HH:MM.';

  const [hour, minute] = value.split(':').map((part) => Number.parseInt(part, 10));

  if (hour === undefined || minute === undefined) return 'Jam tidak valid.';
  if (hour > 23 || minute > 59) return 'Jam tidak valid.';

  return undefined;
};
