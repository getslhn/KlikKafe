import { unstable_rethrow } from 'next/navigation';

import { AppError } from '@/helpers/appError';
import { logError } from '@/helpers/logger';
import { MESSAGES } from '@/helpers/messages';

import type { ActionResult } from '@/@types/globals';
import type { MessageCode } from '@/helpers/messages';

/**
 * Membentuk hasil sukses dari katalog pesan.
 *
 * @param code - kode entri sukses di `MESSAGES`.
 * @param data - payload opsional.
 * @returns `ActionResult` berstatus `success`.
 */
export const ok = <T = undefined>(code: MessageCode, data?: T): ActionResult<T> => ({
  status: 'success',
  title: MESSAGES[code].title,
  message: MESSAGES[code].description,
  ...(data !== undefined ? { data } : {}),
});

/**
 * Membentuk hasil gagal dari katalog pesan.
 *
 * @param code - kode entri di `MESSAGES`.
 * @param fieldErrors - pesan per-field opsional.
 * @returns `ActionResult` berstatus `error`.
 */
export const fail = (code: MessageCode, fieldErrors?: Record<string, string>): ActionResult => ({
  status: 'error',
  title: MESSAGES[code].title,
  message: MESSAGES[code].description,
  ...(fieldErrors ? { fieldErrors } : {}),
});

/**
 * Mengubah exception di batas Server Action menjadi `ActionResult`.
 * Error framework (`redirect()`, `notFound()`) dilempar ulang dulu;
 * `AppError` menjadi hasil sesuai kodenya; sisanya menjadi `INTERNAL`
 * dengan detail hanya di log.
 *
 * @param err - nilai yang ditangkap `catch`.
 * @returns hasil gagal. Melempar ulang error milik framework Next.js.
 */
export const toActionResult = <T = undefined>(err: unknown): ActionResult<T> => {
  unstable_rethrow(err);

  // `data` tidak pernah diisi pada jalur gagal, sehingga bentuk generiknya
  // tetap konsisten dengan tipe sukses (field `data` bersifat opsional).
  if (err instanceof AppError) {
    return fail(err.code, err.fieldErrors) as unknown as ActionResult<T>;
  }

  logError('server-action', err);

  return fail('INTERNAL') as unknown as ActionResult<T>;
};
