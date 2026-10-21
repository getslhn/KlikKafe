/**
 * Memeriksa nomor HP Indonesia.
 * Format: 08xxxxxxxxxx atau +628xxxxxxxxxx (10-13 digit setelah 08/+628).
 *
 * @param value - nilai mentah dari client (tipe tidak dipercaya).
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validatePhone = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Nomor HP harus berupa teks.';

  const cleaned = value.replace(/\s|-/g, '');
  const indonesianPhone = /^(?:\+628|08)\d{8,11}$/;

  if (!indonesianPhone.test(cleaned)) {
    return 'Format nomor HP tidak valid (contoh: 08123456789).';
  }

  return undefined;
};

/**
 * Memeriksa nama lengkap.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateName = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Nama harus berupa teks.';

  const trimmed = value.trim();

  if (trimmed.length < 2) return 'Nama minimal 2 karakter.';
  if (trimmed.length > 100) return 'Nama maksimal 100 karakter.';

  return undefined;
};

/**
 * Memeriksa password.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validatePassword = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Password harus berupa teks.';

  if (value.length < 6) return 'Password minimal 6 karakter.';
  if (value.length > 100) return 'Password maksimal 100 karakter.';

  return undefined;
};

/**
 * Memeriksa kode OTP (6 digit angka).
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateOtpCode = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Kode harus berupa angka.';

  const otpLength = 6;
  if (!/^\d{6}$/.test(value)) {
    return `Kode verifikasi harus ${otpLength} digit angka.`;
  }

  return undefined;
};

/**
 * Memeriksa format UUID.
 *
 * @param value - nilai mentah dari argumen action/params.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateId = (value: unknown): string | undefined => {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof value !== 'string' || !uuid.test(value)) return 'ID tidak valid.';

  return undefined;
};
