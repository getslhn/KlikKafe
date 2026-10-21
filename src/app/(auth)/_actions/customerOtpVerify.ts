'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { toActionResult } from '@/helpers/actionResult';
import { enforceRateLimit, getClientIp } from '@/lib/rateLimit';
import { pool } from '@/lib/pg';
import { createSession } from '@/lib/session';
import { hashOtp, isOtpMatch } from '@/lib/otp';
import * as AuthValidator from '@/validators/auth';

import type { ActionResult } from '@/@types/globals';
import { AppError } from '@/helpers/appError';
import { env } from '@/config/env';

/**
 * Memverifikasi kode OTP pelanggan dan login.
 *
 * Kode OTP disimpan sebagai hash, dibandingkan waktu-konstan, dan
 * consumed dalam satu statement atomik (sekali pakai).
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `phone` dan `code`.
 * @returns gagal bila kode salah/expired; sukses mengalihkan ke beranda pelanggan.
 */
const customerOtpVerifyAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const input = AuthValidator.validateCustomerOtpVerify({
      phone: formData.get('phone'),
      code: formData.get('code'),
    });

    // Rate limit: per IP dan per nomor HP
    const headerList = await headers();
    await enforceRateLimit(`customer_verify:ip:${await getClientIp(headerList)}`, 20, 60);
    await enforceRateLimit(`customer_verify:phone:${input.phone}`, 5, 60);

    const account = await pool.query<{ id: string; name: string }>(
      `
      SELECT id, name FROM users WHERE phone = $1 AND role = 'customer'
      `,
      [input.phone],
    );

    if (account.rows.length === 0) throw new AppError('OTP_INVALID');

    const user = account.rows[0];
    const userId = user.id;

    const sessionResult = await pool.query<{
      otp_code: string | null;
      otp_expires_at: Date | null;
      otp_attempts: number;
    }>(
      `
      SELECT otp_code, otp_expires_at, otp_attempts
        FROM auth_sessions
       WHERE user_id = $1
      `,
      [userId],
    );

    const session = sessionResult.rows[0];

    if (!session?.otp_code || !session.otp_expires_at) {
      throw new AppError('OTP_INVALID');
    }

    if (session.otp_attempts >= env.otpMaxAttempts) {
      throw new AppError('OTP_MAX_ATTEMPTS');
    }

    if (session.otp_expires_at.getTime() <= Date.now()) {
      throw new AppError('OTP_EXPIRED');
    }

    if (!isOtpMatch(session.otp_code, input.code)) {
      // Percobaan salah: naikkan penghitung secara atomik.
      await pool.query(
        `
        UPDATE auth_sessions
           SET otp_attempts = otp_attempts + 1
         WHERE user_id = $1
        `,
        [userId],
      );

      throw new AppError('OTP_INVALID');
    }

    // Kode benar: consumed dalam satu statement (sekali pakai) sehingga
    // kode yang sama tidak bisa dipakai dua kali saat raced.
    const consumed = await pool.query(
      `
      UPDATE auth_sessions
         SET otp_code = NULL,
             otp_expires_at = NULL,
             otp_attempts = 0,
             last_login_at = NOW()
       WHERE user_id = $1
         AND otp_code = $2
      `,
      [userId, hashOtp(input.code)],
    );

    if (consumed.rowCount === 0) throw new AppError('OTP_INVALID');

    await createSession({ id: userId, name: user.name, role: 'customer' });

    redirect('/');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default customerOtpVerifyAction;
