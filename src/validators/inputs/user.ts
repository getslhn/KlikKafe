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
 * Memeriksa identifier login admin (username atau email).
 *
 * Nilai yang mengandung `@` dianggap email, selain itu username.
 * Username hanya boleh huruf, angka, titik, garis bawah, dan strip.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateIdentifier = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Username atau email harus berupa teks.';

  const trimmed = value.trim();

  if (trimmed.length === 0) return 'Username atau email wajib diisi.';

  if (trimmed.includes('@')) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!email.test(trimmed)) return 'Format email tidak valid (contoh: admin@klikkafe.id).';

    if (trimmed.length > 150) return 'Email maksimal 150 karakter.';

    return undefined;
  }

  const username = /^[a-zA-Z0-9._-]+$/;

  if (!username.test(trimmed)) {
    return 'Format username tidak valid (huruf, angka, titik, garis bawah, atau strip).';
  }

  if (trimmed.length < 3) return 'Username minimal 3 karakter.';
  if (trimmed.length > 50) return 'Username maksimal 50 karakter.';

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
