import { redirect } from 'next/navigation';

import * as PromoQuery from '@/app/(business)/_queries/promo';
import { getSession } from '@/lib/session';

import AdminPromosClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman pengelolaan promo admin.
 *
 * Server Component: guard sesi, ambil daftar promo, render client.
 */
const AdminPromosPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const promos = await PromoQuery.listPromos();

  return <AdminPromosClient promos={promos} />;
};

export default AdminPromosPage;
