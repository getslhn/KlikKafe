/**
 * Validasi field yang tidak milik entitas tertentu (mis. OTP, token).
 * Dipakai lintas domain.
 */

/**
 * Memeriksa kode OTP (6 digit angka).
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateOtpCode = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Kode harus berupa angka.';

  if (!/^\d{6}$/.test(value)) {
    return 'Kode verifikasi harus 6 digit angka.';
  }

  return undefined;
};
