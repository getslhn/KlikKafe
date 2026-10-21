import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as BookingQuery from '@/app/(customer)/_queries/booking';

import CartClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman keranjang dan checkout pelanggan.
 * Server Component: guard sesi, ambil daftar meja, render client.
 */
const CartPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const tables = await BookingQuery.listTables();

  return <CartClient tables={tables} />;
};

export default CartPage;
