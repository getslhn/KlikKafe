'use server';

import { redirect } from 'next/navigation';

import { toActionResult } from '@/helpers/actionResult';
import { clearSession } from '@/lib/session';
import { requireRole } from '@/lib/session';

import type { ActionResult } from '@/@types/globals';

/**
 * Memproses logout pelanggan.
 *
 * @returns sukses mengalihkan ke halaman login.
 */
const customerSignOutAction = async (): Promise<ActionResult> => {
  try {
    await requireRole('customer');
    await clearSession();
    redirect('/signin');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default customerSignOutAction;
