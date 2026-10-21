import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as MenuQuery from '@/app/(business)/_queries/menu';
import * as TableQuery from '@/app/(business)/_queries/table';

import AdminManualOrdersClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman pesanan manual admin.
 * Server Component: guard sesi, ambil menu dan meja, render client.
 */
const AdminManualOrdersPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [items, tables] = await Promise.all([
    MenuQuery.listAdminMenuItems(),
    TableQuery.listTables(),
  ]);

  return <AdminManualOrdersClient items={items} tables={tables} />;
};

export default AdminManualOrdersPage;
