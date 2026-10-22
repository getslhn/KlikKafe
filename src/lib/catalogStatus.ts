/**
 * Konstanta label status untuk meja, booking, dan pesanan.
 *
 * Murni label, sehingga aman dipakai di server maupun client component.
 * Label ini dipakai juga untuk menyusun keterangan audit log supaya
 * istilah yang dilihat admin selalu sama dengan istilah di panel admin.
 */

import type { BookingStatus, OrderStatus, TableStatus } from '@/@types/catalog';

/** Label tampilan untuk status meja. */
export const TABLE_STATUS_LABELS: Record<TableStatus, string> = {
  available: 'Tersedia',
  reserved: 'Dipesan',
  occupied: 'Terisi',
};

/** Label tampilan untuk status booking. */
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  rejected: 'Ditolak',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

/** Label tampilan untuk status pesanan. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  preparing: 'Disiapkan',
  ready: 'Siap',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};
