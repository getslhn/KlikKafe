import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import CustomerHomeClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman beranda pelanggan.
 * Server Component: guard sesi, render client.
 */
const CustomerHomePage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  return <CustomerHomeClient userName={user.name} />;
};

export default CustomerHomePage;
