import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as OrderQuery from '@/app/(business)/_queries/order';

import AdminDashboardClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman dasbor admin.
 * Server Component: guard sesi, ambil ringkasan, render client.
 */
const AdminDashboardPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [stats, orders] = await Promise.all([
    OrderQuery.getDashboardStats(),
    OrderQuery.listOrders({ status: null, limit: 5, offset: 0 }),
  ]);

  return <AdminDashboardClient stats={stats} recentOrders={orders} />;
};

export default AdminDashboardPage;
