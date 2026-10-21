import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as ProfileQuery from '@/app/(customer)/_queries/profile';

import StampClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman kartu stamp pelanggan.
 * Server Component: guard sesi, ambil jumlah stamp, render client.
 */
const StampPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const profile = await ProfileQuery.getCustomerProfile(user.id);

  if (!profile) redirect('/signin');

  return <StampClient stampCount={profile.stamp_count} />;
};

export default StampPage;
