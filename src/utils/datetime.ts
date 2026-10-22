/**
 * Utilitas waktu generik.
 *
 * Semua fungsi di berkas ini murni, tanpa akses database, tanpa `process.env`,
 * dan tanpa konteks domain, sehingga aman dipakai di server maupun client
 * component.
 */

/** Opsi bawaan untuk tanggal dan jam. */
const LOCAL_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

/** Opsi bawaan untuk tanggal saja. */
const LOCAL_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
};

/**
 * Waktu sekarang.
 *
 * @returns objek `Date` berisi waktu server saat fungsi dipanggil.
 */
export const now = (): Date => new Date();

/**
 * Ubah waktu menjadi ISO string UTC.
 *
 * Dipakai saat nilai waktu harus dikirim dari server ke client, karena
 * `Date` mentah tidak selalu terserialisasi baik melewati batas RSC.
 *
 * @param value - waktu sumber.
 * @returns ISO string UTC, contoh: `2026-10-22T03:15:00.000Z`.
 */
export const toIsoUtc = (value: Date | string): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '';

  return date.toISOString();
};

/**
 * Format waktu mengikuti zona waktu perangkat.
 *
 * Tanpa `timeZone` eksplisit, waktu ditampilkan memakai zona waktu perangkat
 * pengguna, sehingga tanggal dan jam yang tampil selalu sesuai dengan yang
 * dilihat pengguna.
 *
 * @param value - waktu sumber.
 * @param options - opsi format `Intl`, memakai bawaan tanggal dan jam.
 * @returns teks waktu lokal, contoh: `15 Des 2024, 18:30`.
 */
export const formatLocal = (
  value: string | Date,
  options: Intl.DateTimeFormatOptions = LOCAL_DATE_TIME_OPTIONS,
): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleString('id-ID', options);
};

/**
 * Format waktu pada zona waktu tertentu.
 *
 * Hanya dipakai untuk laporan internal yang memang butuh zona lain, bukan
 * untuk tampilan umum.
 *
 * @param value - waktu sumber.
 * @param timeZone - nama zona waktu IANA, contoh: `Asia/Jakarta`.
 * @param options - opsi format `Intl`, memakai bawaan tanggal dan jam.
 * @returns teks waktu pada zona yang diminta.
 */
export const formatLocalWithZone = (
  value: string | Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = LOCAL_DATE_TIME_OPTIONS,
): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleString('id-ID', { ...options, timeZone });
};

/**
 * Format tanggal saja.
 *
 * @param value - waktu sumber.
 * @returns teks tanggal lokal, contoh: `15 Des 2024`.
 */
export const formatDate = (value: string | Date): string => formatLocal(value, LOCAL_DATE_OPTIONS);

/**
 * Format tanggal dan jam.
 *
 * @param value - waktu sumber.
 * @returns teks tanggal dan jam lokal, contoh: `15 Des 2024, 18:30`.
 */
export const formatDateTime = (value: string | Date): string =>
  formatLocal(value, LOCAL_DATE_TIME_OPTIONS);

/**
 * Format tanggal dari kolom `DATE` yang dikirim sebagai teks `YYYY-MM-DD`.
 *
 * Kolom `DATE` tidak punya zona waktu, jadi nilainya ditafsirkan sebagai
 * tengah malam waktu lokal, bukan UTC.
 *
 * @param value - tanggal sumber, teks `YYYY-MM-DD` atau objek `Date`.
 * @returns teks tanggal lokal, contoh: `15 Des 2024`.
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
