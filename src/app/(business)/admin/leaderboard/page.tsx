import { redirect } from 'next/navigation';

import { getLeaderboard } from '@/services/leaderboard';
import { getSession } from '@/lib/session';
import { isLeaderboardVisible } from '@/services/settings';

import AdminLeaderboardClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman papan peringkat admin.
 *
 * Server Component: guard sesi, ambil peringkat teratas dan status
 * visibilitas papan peringkat, render client.
 */
const AdminLeaderboardPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const [entries, isVisible] = await Promise.all([getLeaderboard(20), isLeaderboardVisible()]);

  return <AdminLeaderboardClient entries={entries} isVisible={isVisible} />;
};

export default AdminLeaderboardPage;
