import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as TableQuery from '@/app/(business)/_queries/table';

import AdminTablesClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman kelola meja admin.
 * Server Component: guard sesi, ambil meja, render client.
 */
const AdminTablesPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const tables = await TableQuery.listTables();

  return <AdminTablesClient tables={tables} />;
};

export default AdminTablesPage;
