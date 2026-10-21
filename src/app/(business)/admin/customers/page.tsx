import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as CustomerQuery from '@/app/(business)/_queries/customer';

import AdminCustomersClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman daftar pelanggan admin.
 * Server Component: guard sesi, ambil pelanggan, render client.
 */
const AdminCustomersPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [customers, total] = await Promise.all([
    CustomerQuery.listCustomers({
      limit: 50,
      offset: 0,
      sortBy: 'created_at',
      direction: 'desc',
    }),
    CustomerQuery.countCustomers(),
  ]);

  return <AdminCustomersClient customers={customers} total={total} />;
};

export default AdminCustomersPage;
