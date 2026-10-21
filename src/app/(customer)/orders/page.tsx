import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as OrderQuery from '@/app/(customer)/_queries/order';

import OrdersClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman riwayat pesanan pelanggan.
 * Server Component: guard sesi, ambil pesanan pelanggan, render client.
 */
const OrdersPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const orders = await OrderQuery.listMyOrders(user.id);

  return <OrdersClient orders={orders} />;
};

export default OrdersPage;
