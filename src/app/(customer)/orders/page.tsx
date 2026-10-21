import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import OrdersClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman riwayat pesanan pelanggan.
 * Server Component: guard sesi, render client.
 */
const OrdersPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  return <OrdersClient />;
};

export default OrdersPage;
