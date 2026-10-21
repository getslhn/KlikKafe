import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as MenuQuery from '@/app/(customer)/_queries/menu';

import MenuClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman daftar menu pelanggan.
 * Server Component: guard sesi, ambil data menu, render client.
 */
const MenuPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const [categories, items] = await Promise.all([
    MenuQuery.listMenuCategories(),
    MenuQuery.listMenuItems({ onlyAvailable: false }),
  ]);

  return <MenuClient categories={categories} items={items} />;
};

export default MenuPage;
