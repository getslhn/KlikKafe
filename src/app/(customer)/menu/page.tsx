import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import MenuClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman daftar menu pelanggan.
 * Server Component: guard sesi, render client.
 */
const MenuPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  return <MenuClient />;
};

export default MenuPage;
