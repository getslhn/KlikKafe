import { redirect } from 'next/navigation';

import * as LoyaltyQuery from '@/app/(business)/_queries/loyalty';
import { getSession } from '@/lib/session';

import AdminPointsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman pengelolaan poin admin.
 *
 * Server Component: guard sesi, ambil aturan poin, saldo pelanggan, dan
 * transaksi terbaru, lalu render client.
 */
const AdminPointsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [rules, balances, transactions] = await Promise.all([
    LoyaltyQuery.listPointRules(),
    LoyaltyQuery.listCustomerBalances({ limit: 50, offset: 0 }),
    LoyaltyQuery.listPointTransactions({ limit: 20, offset: 0 }),
  ]);

  return <AdminPointsClient rules={rules} balances={balances} transactions={transactions} />;
};

export default AdminPointsPage;
