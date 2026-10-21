'use server';

import { headers } from 'next/headers';

import { ok, toActionResult } from '@/helpers/actionResult';
import { enforceRateLimit, getClientIp } from '@/lib/rateLimit';
import { pool } from '@/lib/pg';
import { generateOtpCode, hashOtp } from '@/lib/otp';
import * as AuthValidator from '@/validators/auth';
import * as UserQuery from '@/app/(auth)/_queries/user';

import type { ActionResult } from '@/@types/globals';
import { env } from '@/config/env';
import { logInfo } from '@/helpers/logger';

/**
 * Mengirim kode OTP ke nomor HP pelanggan.
 *
 * Anti-enumerasi: respons selalu "sukses" baik nomor terdaftar atau
 * tidak, sehingga penyerang tidak bisa menebak nomor yang terdaftar.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `phone`.
 * @returns sukses bila permintaan diproses.
 */
const customerOtpRequestAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const input = AuthValidator.validateCustomerOtpRequest({
      phone: formData.get('phone'),
    });

    // Rate limit: per IP dan per nomor HP
    const headerList = await headers();
    await enforceRateLimit(`customer_otp:ip:${await getClientIp(headerList)}`, 20, 60);
    await enforceRateLimit(`customer_otp:phone:${input.phone}`, 3, 60);

    const account = await UserQuery.findAuthByPhone(input.phone);

    // Anti-enumerasi: kode hanya dibuat bila akun ada, tapi respons
    // untuk pengguna tetap sama.
    if (account) {
      const code = generateOtpCode();
      const expiresAt = new Date(Date.now() + env.otpExpiryMinutes * 60 * 1000);

      // Di database hanya hash kode yang disimpan.
      await pool.query(
        `
        INSERT INTO auth_sessions (user_id, otp_code, otp_expires_at, otp_attempts)
        VALUES ($1, $2, $3, 0)
        ON CONFLICT (user_id) DO UPDATE
          SET otp_code = $2, otp_expires_at = $3, otp_attempts = 0
        `,
        [account.id, hashOtp(code), expiresAt],
      );

      // TODO: Kirim kode lewat penyedia SMS/WhatsApp (mis. Fonnte, Twilio).
      //	Sementara ini hanya dicatat di log development.
      if (!env.isProduction) {
        logInfo('auth', 'OTP dibuat (belum dikirim ke penyedia SMS)', {
          phone: input.phone,
          code,
        });
      }
    }

    return ok('OTP_SENT');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default customerOtpRequestAction;
