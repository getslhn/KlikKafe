import { redirect } from 'next/navigation';

import * as AnnouncementQuery from '@/app/(customer)/_queries/announcement';
import { getSession } from '@/lib/session';

import CustomerNotificationsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman notifikasi pelanggan.
 *
 * Server Component: guard sesi, ambil pengumuman beserta penanda baca,
 * lalu render client.
 */
const CustomerNotificationsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const announcements = await AnnouncementQuery.listAnnouncementsForUser(user.id, 'customer');

  return <CustomerNotificationsClient announcements={announcements} />;
};

export default CustomerNotificationsPage;
