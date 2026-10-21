'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { toActionResult } from '@/helpers/actionResult';
import { enforceRateLimit, getClientIp } from '@/lib/rateLimit';
import { verifyPassword } from '@/lib/password';
import { createSession } from '@/lib/session';
import { AppError } from '@/helpers/appError';
import * as AuthValidator from '@/validators/auth';
import * as UserQuery from '@/app/(auth)/_queries/user';

import type { ActionResult } from '@/@types/globals';

/**
 * Memproses login admin dengan username atau email dan password.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `identifier` dan `password`.
 * @returns gagal bila kredensial salah; sukses mengalihkan ke dasbor admin.
 */
const adminSignInAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const input = AuthValidator.validateAdminSignIn({
      identifier: formData.get('identifier'),
      password: formData.get('password'),
    });

    // Rate limit: per IP dan per identifier
    const headerList = await headers();
    await enforceRateLimit(`admin_signin:ip:${await getClientIp(headerList)}`, 20, 60);
    await enforceRateLimit(`admin_signin:identifier:${input.identifier.toLowerCase()}`, 5, 60);

    const account = await UserQuery.findAuthByIdentifier(input.identifier);

    // Verifikasi tetap dijalankan walau akun tidak ada (waktu proses serupa)
    const valid = await verifyPassword(input.password, account?.password_hash);

    if (!account || !valid) throw new AppError('INVALID_CREDENTIALS');

    if (account.role !== 'admin') throw new AppError('FORBIDDEN');

    await createSession({ id: account.id, name: account.name, role: 'admin' });

    redirect('/admin');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default adminSignInAction;
