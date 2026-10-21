import { AppError } from '@/helpers/appError';
import * as UserInput from '@/validators/inputs/user';

import type { PromoInput, RedemptionStatusInput } from '@/@types/promo';

/** Batas biaya promo dalam poin. */
const MAX_POINTS_COST = 100_000;

/** Batas stok promo. */
const MAX_STOCK = 10_000;

/** Batas panjang deskripsi promo. */
const MAX_DESCRIPTION = 300;

/**
 * Memvalidasi input simpan promo oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `PromoInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validatePromoInput = (input: unknown): PromoInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const id = source['id'] ? String(source['id']) : null;
  const name = String(source['name'] ?? '').trim();
  const description = String(source['description'] ?? '').trim();
  const pointsCost = Number.parseInt(String(source['pointsCost'] ?? ''), 10);
  const stock = Number.parseInt(String(source['stock'] ?? ''), 10);

  if (id) {
    const idError = UserInput.validateId(id);

    if (idError) fieldErrors['id'] = idError;
  }

  if (name.length < 2) fieldErrors['name'] = 'Nama promo minimal 2 karakter.';
  if (name.length > 100) fieldErrors['name'] = 'Nama promo maksimal 100 karakter.';
  if (description.length > MAX_DESCRIPTION) {
    fieldErrors['description'] = `Deskripsi maksimal ${MAX_DESCRIPTION} karakter.`;
  }

  if (!Number.isFinite(pointsCost) || pointsCost <= 0) {
    fieldErrors['pointsCost'] = 'Biaya poin harus angka dan lebih dari 0.';
  } else if (pointsCost > MAX_POINTS_COST) {
    fieldErrors['pointsCost'] = `Biaya poin maksimal ${MAX_POINTS_COST}.`;
  }

  if (!Number.isFinite(stock) || stock < 0) {
    fieldErrors['stock'] = 'Stok harus angka dan tidak boleh negatif.';
  } else if (stock > MAX_STOCK) {
    fieldErrors['stock'] = `Stok maksimal ${MAX_STOCK}.`;
  }

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    id,
    name,
    description,
    pointsCost,
    stock,
    isActive: source['isActive'] === true || source['isActive'] === 'true',
  };
};

/**
 * Memvalidasi input perubahan status penukaran promo.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `RedemptionStatusInput`. Melempar
 * `AppError("VALIDATION")`.
 */
export const validateRedemptionStatusInput = (input: unknown): RedemptionStatusInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const redemptionId = String(source['redemptionId'] ?? '');
  const status = String(source['status'] ?? '');
  const note = String(source['note'] ?? '').trim();

  const redemptionIdError = UserInput.validateId(redemptionId);

  if (redemptionIdError) fieldErrors['redemptionId'] = redemptionIdError;

  if (status !== 'fulfilled' && status !== 'rejected') {
    fieldErrors['status'] = 'Status penukaran tidak valid.';
  }

  if (note.length > 200) fieldErrors['note'] = 'Catatan maksimal 200 karakter.';

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    redemptionId,
    status: status as RedemptionStatusInput['status'],
    note,
  };
};
