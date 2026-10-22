'use server';

import { revalidatePath } from 'next/cache';

import { describeCustomer } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { pool } from '@/lib/pg';
import { hashPassword } from '@/lib/password';
import { requireRole } from '@/lib/session';
import * as AuthValidator from '@/validators/auth';
import { AppError } from '@/helpers/appError';

import type { ActionResult } from '@/@types/globals';
import type { UserData } from '@/@types/user';

/**
 * Membuat akun pelanggan baru (oleh admin).
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `phone`, `name`, `password`.
 * @returns sukses dengan data pelanggan; gagal `PHONE_ALREADY_EXISTS` bila nomor sudah terdaftar.
 */
const createCustomerAction = async (
  _prev: ActionResult<UserData> | null,
  formData: FormData,
): Promise<ActionResult<UserData>> => {
  try {
    const admin = await requireRole('admin');

    const input = AuthValidator.validateCreateCustomer({
      phone: formData.get('phone'),
      name: formData.get('name'),
      password: formData.get('password'),
    });

    // Cek nomor HP unik
    const exists = await pool.query<{ exists: boolean }>(
      `
      SELECT EXISTS(SELECT 1 FROM users WHERE phone = $1) AS exists
      `,
      [input.phone],
    );

    if (exists.rows[0]?.exists) throw new AppError('PHONE_ALREADY_EXISTS');

    const passwordHash = await hashPassword(input.password);

    const result = await pool.query<UserData>(
      `
      INSERT INTO users (phone, name, password_hash, role)
      VALUES ($1, $2, $3, 'customer')
      RETURNING id, phone, name, password_hash, role, username, email, stamp_count, created_at, updated_at
      `,
      [input.phone, input.name, passwordHash],
    );

    const customer = result.rows[0];

    if (!customer) throw new Error('INSERT users tidak mengembalikan baris');

    await logAudit({
      action: AUDIT_ACTIONS.customerCreated,
      actor: admin,
      entityType: 'customer',
      entityId: customer.id,
      detail: describeCustomer(customer),
    });

    revalidatePath('/admin/customers');

    return ok('CUSTOMER_CREATED', customer);
  } catch (err: unknown) {
    return toActionResult<UserData>(err);
  }
};

export default createCustomerAction;
