import { redirect } from 'next/navigation';

import * as PromoQuery from '@/app/(business)/_queries/promo';
import { getSession } from '@/lib/session';

import AdminRedemptionsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman penukaran promo admin.
 *
 * Server Component: guard sesi, ambil daftar penukaran, render client.
 */
const AdminRedemptionsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const redemptions = await PromoQuery.listRedemptions({ limit: 50, offset: 0 });

  return <AdminRedemptionsClient redemptions={redemptions} />;
};

export default AdminRedemptionsPage;
