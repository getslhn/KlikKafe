import { AppError } from '@/helpers/appError';
import { isPointRuleCode } from '@/helpers/points';
import * as UserInput from '@/validators/inputs/user';

import type { AdjustPointsInput, PointRuleInput } from '@/@types/loyalty';

/** Batas nilai poin manual yang boleh dikirim admin. */
const MAX_MANUAL_POINTS = 10_000;

/** Batas nilai poin pada aturan poin. */
const MAX_RULE_POINTS = 1_000;

/**
 * Memvalidasi input penyesuaian poin manual oleh admin.
 *
 * @param input - nilai mentah (mis. field dari `FormData`).
 * @returns input bersih bertipe `AdjustPointsInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateAdjustPoints = (input: unknown): AdjustPointsInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const userId = String(source['userId'] ?? '');
  const userIdError = UserInput.validateId(userId);

  const points = Number.parseInt(String(source['points'] ?? ''), 10);
  const description = String(source['description'] ?? '').trim();

  if (userIdError) fieldErrors['userId'] = userIdError;

  if (!Number.isFinite(points) || points === 0) {
    fieldErrors['points'] = 'Jumlah poin harus angka dan tidak boleh 0.';
  } else if (Math.abs(points) > MAX_MANUAL_POINTS) {
    fieldErrors['points'] = `Poin maksimal ${MAX_MANUAL_POINTS} per transaksi.`;
  }

  if (description.length < 3)
    fieldErrors['description'] = 'Alasan wajib diisi (minimal 3 karakter).';
  if (description.length > 200) fieldErrors['description'] = 'Alasan maksimal 200 karakter.';

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return { userId, points, description };
};

/**
 * Memvalidasi input perubahan aturan poin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `PointRuleInput`. Melempar
 * `AppError("VALIDATION")`.
 */
export const validatePointRule = (input: unknown): PointRuleInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const code = String(source['code'] ?? '').trim();
  const points = Number.parseInt(String(source['points'] ?? ''), 10);

  if (!isPointRuleCode(code)) fieldErrors['code'] = 'Aturan poin tidak dikenal.';

  if (!Number.isFinite(points) || points < 0) {
    fieldErrors['points'] = 'Nilai poin harus angka dan tidak boleh negatif.';
  } else if (points > MAX_RULE_POINTS) {
    fieldErrors['points'] = `Nilai poin maksimal ${MAX_RULE_POINTS}.`;
  }

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    code,
    points,
    isActive: source['isActive'] === true || source['isActive'] === 'true',
  };
};
