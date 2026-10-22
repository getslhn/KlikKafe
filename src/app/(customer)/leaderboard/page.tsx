import { redirect } from 'next/navigation';

import { getLeaderboard } from '@/services/leaderboard';
import { getSession } from '@/lib/session';
import { isLeaderboardVisible } from '@/services/settings';

import CustomerLeaderboardClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman papan peringkat pelanggan.
 *
 * Server Component: guard sesi, cek apakah papan peringkat dinyalakan admin,
 * ambil peringkat teratas, lalu render client.
 */
const CustomerLeaderboardPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const isVisible = await isLeaderboardVisible();

  if (!isVisible) {
    return <CustomerLeaderboardClient entries={[]} isVisible={false} currentUserId={user.id} />;
  }

  const entries = await getLeaderboard(10);

  return <CustomerLeaderboardClient entries={entries} isVisible currentUserId={user.id} />;
};

export default CustomerLeaderboardPage;
