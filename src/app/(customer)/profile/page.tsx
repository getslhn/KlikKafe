import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as ProfileQuery from '@/app/(customer)/_queries/profile';

import ProfileClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman profil pelanggan.
 * Server Component: guard sesi, ambil profil, render client.
 */
const ProfilePage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const profile = await ProfileQuery.getCustomerProfile(user.id);

  if (!profile) redirect('/signin');

  return (
    <ProfileClient
      name={profile.name}
      phone={profile.phone}
      stampCount={profile.stamp_count}
      createdAt={profile.created_at.toISOString()}
    />
  );
};

export default ProfilePage;
