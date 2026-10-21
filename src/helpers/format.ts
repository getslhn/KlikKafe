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
 * @param value - tanggal sumber.
 * @returns teks tanggal lokal.
 */
export const formatDateOnly = (value: string): string => {
  if (!value) return '-';

  return formatDate(new Date(`${value}T00:00:00`));
};
