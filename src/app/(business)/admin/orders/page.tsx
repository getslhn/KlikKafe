import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as OrderQuery from '@/app/(business)/_queries/order';

import AdminOrdersClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman daftar pesanan admin.
 * Server Component: guard sesi, ambil pesanan, render client.
 */
const AdminOrdersPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const orders = await OrderQuery.listOrders({ status: null, limit: 50, offset: 0 });

  return <AdminOrdersClient orders={orders} />;
};

export default AdminOrdersPage;
