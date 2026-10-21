import { redirect } from 'next/navigation';

import * as PointsQuery from '@/app/(customer)/_queries/points';
import { getSession } from '@/lib/session';

import CustomerPointsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman poin pelanggan.
 *
 * Server Component: guard sesi, ambil saldo dan riwayat poin, render client.
 */
const CustomerPointsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const [balance, transactions] = await Promise.all([
    PointsQuery.getPointBalance(user.id),
    PointsQuery.listMyPointTransactions(user.id),
  ]);

  return <CustomerPointsClient balance={balance} transactions={transactions} />;
};

export default CustomerPointsPage;
