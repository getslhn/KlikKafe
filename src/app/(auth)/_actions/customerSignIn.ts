'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { toActionResult } from '@/helpers/actionResult';
import { enforceRateLimit, getClientIp } from '@/lib/rateLimit';
import { verifyPassword } from '@/lib/password';
import { createSession } from '@/lib/session';
import { AppError } from '@/helpers/appError';
import { pool } from '@/lib/pg';
import * as AuthValidator from '@/validators/auth';
import * as UserQuery from '@/app/(auth)/_queries/user';

import type { ActionResult } from '@/@types/globals';

/**
 * Memproses login pelanggan dengan nomor HP dan password.
 *
 * Akun pelanggan dibuat oleh admin, sehingga pelanggan tidak daftar
 * sendiri. Password diverifikasi terhadap hash bcrypt yang tersimpan.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `phone` dan `password`.
 * @returns gagal bila kredensial salah; sukses mengalihkan ke beranda.
 */
const customerSignInAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const input = AuthValidator.validateCustomerSignIn({
      phone: formData.get('phone'),
      password: formData.get('password'),
    });

    // Rate limit: per IP dan per nomor HP
    const headerList = await headers();
    await enforceRateLimit(`customer_signin:ip:${await getClientIp(headerList)}`, 20, 60);
    await enforceRateLimit(`customer_signin:phone:${input.phone}`, 5, 60);

    const account = await UserQuery.findAuthByPhone(input.phone);

    // Verifikasi tetap dijalankan walau akun tidak ada (waktu proses serupa)
    const valid = await verifyPassword(input.password, account?.password_hash);

    if (!account || !valid) throw new AppError('INVALID_CREDENTIALS');

    if (account.role !== 'customer') throw new AppError('FORBIDDEN');

    await pool.query(
      `
      INSERT INTO auth_sessions (user_id, last_login_at)
      VALUES ($1, NOW())
      ON CONFLICT (user_id) DO UPDATE
        SET last_login_at = NOW()
      `,
      [account.id],
    );

    await createSession({ id: account.id, name: account.name, role: 'customer' });

    redirect('/');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default customerSignInAction;
