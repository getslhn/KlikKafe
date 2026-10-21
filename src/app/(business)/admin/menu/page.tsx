import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as MenuQuery from '@/app/(business)/_queries/menu';

import AdminMenuClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman kelola menu admin.
 * Server Component: guard sesi, ambil item menu dan kategori, render client.
 */
const AdminMenuPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [items, categories] = await Promise.all([
    MenuQuery.listAdminMenuItems(),
    MenuQuery.listAllCategories(),
  ]);

  return <AdminMenuClient items={items} categories={categories} />;
};

export default AdminMenuPage;
