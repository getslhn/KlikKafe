/**
 * Format angka menjadi Rupiah, contoh: 73000 menjadi `Rp 73.000`.
 *
 * @param value - nilai rupiah.
 * @returns teks rupiah siap tampil.
 */
export const formatRupiah = (value: number): string => `Rp ${value.toLocaleString('id-ID')}`;

/**
 * Format tanggal dan jam dari nilai `Date` atau string ISO.
 *
 * @param value - tanggal sumber.
 * @returns teks tanggal lokal, contoh: `15 Des 2024, 18:30`.
 */
export const formatDateTime = (value: string | Date): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format tanggal saja dari nilai `Date` atau string ISO.
 *
 * @param value - tanggal sumber.
 * @returns teks tanggal lokal, contoh: `15 Des 2024`.
 */
export const formatDate = (value: string | Date): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format tanggal ISO (YYYY-MM-DD) menjadi teks lokal.
 *
 * Nilai `Date` juga diterima supaya aman dipakai untuk data yang datang
 * langsung dari database.
 *
 * @param value - tanggal sumber.
 * @returns teks tanggal lokal.
 */
export const formatDateOnly = (value: string | Date): string => {
  if (!value) return '-';

  if (value instanceof Date) return formatDate(value);

  return formatDate(new Date(`${value}T00:00:00`));
};

/**
 * Format jam dari string `HH:MM` atau `HH:MM:SS`.
 *
 * @param value - jam sumber.
 * @returns teks jam lokal, contoh: `18:30`.
 */
export const formatTime = (value: string): string => {
  const trimmed = value?.trim() ?? '';

  if (!trimmed) return '-';

  const match = /^(\d{1,2}:\d{2})/.exec(trimmed);

  return match?.[1] ?? trimmed;
};

/**
 * Ubah `Date` menjadi teks tanggal ISO sesuai waktu lokal (YYYY-MM-DD).
 *
 * Dipakai untuk membandingkan tanggal dengan kolom `DATE` di database yang
 * selalu memakai waktu lokal.
 *
 * @param date - tanggal sumber.
 * @returns teks tanggal ISO, contoh: `2026-10-22`.
 */
export const toIsoDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};
