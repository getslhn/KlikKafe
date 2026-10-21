import { redirect } from 'next/navigation';

import * as PointsQuery from '@/app/(customer)/_queries/points';
import * as PromoQuery from '@/app/(customer)/_queries/promo';
import { getSession } from '@/lib/session';

import CustomerPromosClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman promo pelanggan.
 *
 * Server Component: guard sesi, ambil saldo poin, promo aktif, dan riwayat
 * penukaran pelanggan, lalu render client.
 */
const CustomerPromosPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const [balance, promos, redemptions] = await Promise.all([
    PointsQuery.getPointBalance(user.id),
    PromoQuery.listActivePromos(),
    PromoQuery.listMyRedemptions(user.id),
  ]);

  return <CustomerPromosClient balance={balance} promos={promos} redemptions={redemptions} />;
};

export default CustomerPromosPage;
