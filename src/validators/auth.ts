import { AppError } from '@/helpers/appError';

import * as UserInput from '@/validators/inputs/user';

import type { AdminSignInInput, CreateCustomerInput, CustomerSignInInput } from '@/@types/user';

/**
 * Memvalidasi input login admin dan hanya mengambil field yang diizinkan.
 *
 * @param input - nilai mentah (mis. field dari `FormData`).
 * @returns input bersih bertipe `AdminSignInInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateAdminSignIn = (input: unknown): AdminSignInInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};
  const identifierError = UserInput.validateIdentifier(source['identifier']);
  const passwordError = UserInput.validatePassword(source['password']);

  if (identifierError) fieldErrors['identifier'] = identifierError;
  if (passwordError) fieldErrors['password'] = passwordError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    identifier: String(source['identifier']).trim(),
    password: String(source['password']),
  };
};

/**
 * Memvalidasi input login pelanggan (nomor HP + password).
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `CustomerSignInInput`. Melempar
 * `AppError("VALIDATION")`.
 */
export const validateCustomerSignIn = (input: unknown): CustomerSignInInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};
  const phoneError = UserInput.validatePhone(source['phone']);
  const passwordError = UserInput.validatePassword(source['password']);

  if (phoneError) fieldErrors['phone'] = phoneError;
  if (passwordError) fieldErrors['password'] = passwordError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    phone: String(source['phone']).trim(),
    password: String(source['password']),
  };
};

/**
 * Memvalidasi pembuatan pelanggan oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih. Melempar `AppError("VALIDATION")`.
 */
export const validateCreateCustomer = (input: unknown): CreateCustomerInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};
  const phoneError = UserInput.validatePhone(source['phone']);
  const nameError = UserInput.validateName(source['name']);
  const passwordError = UserInput.validatePassword(source['password']);

  if (phoneError) fieldErrors['phone'] = phoneError;
  if (nameError) fieldErrors['name'] = nameError;
  if (passwordError) fieldErrors['password'] = passwordError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    phone: String(source['phone']).trim(),
    name: String(source['name']).trim(),
    password: String(source['password']),
  };
};
