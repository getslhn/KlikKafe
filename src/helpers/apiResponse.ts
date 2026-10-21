import { NextResponse } from 'next/server';

import { AppError } from '@/helpers/appError';
import { logError } from '@/helpers/logger';
import { MESSAGES } from '@/helpers/messages';

import type { MessageCode } from '@/helpers/messages';

const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store' } as const;

/**
 * Respons sukses Route Handler.
 *
 * @param code - kode entri sukses di `MESSAGES`.
 * @param data - payload opsional.
 * @returns respons JSON dengan status HTTP dari katalog.
 */
export const jsonOk = <T = undefined>(code: MessageCode, data?: T): NextResponse =>
  NextResponse.json(
    {
      title: MESSAGES[code].title,
      message: MESSAGES[code].description,
      ...(data !== undefined ? { data } : {}),
    },
    { status: MESSAGES[code].http, headers: PRIVATE_HEADERS },
  );

/**
 * Respons gagal Route Handler dari exception.
 *
 * @param err - nilai yang ditangkap `catch`.
 * @returns respons JSON; error tak terduga menjadi 500 generik.
 */
export const jsonError = (err: unknown): NextResponse => {
  const code: MessageCode = err instanceof AppError ? err.code : 'INTERNAL';

  if (!(err instanceof AppError)) logError('route-handler', err);

  return NextResponse.json(
    {
      title: MESSAGES[code].title,
      message: MESSAGES[code].description,
      ...(err instanceof AppError && err.fieldErrors ? { fieldErrors: err.fieldErrors } : {}),
    },
    { status: MESSAGES[code].http, headers: PRIVATE_HEADERS },
  );
};
