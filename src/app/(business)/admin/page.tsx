import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import AdminDashboardClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman dasbor admin.
 * Server Component: guard sesi, render client.
 */
const AdminDashboardPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  return <AdminDashboardClient />;
};

export default AdminDashboardPage;
