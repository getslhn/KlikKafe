import { redirect } from 'next/navigation';

import * as AnnouncementQuery from '@/app/(business)/_queries/announcement';
import { getSession } from '@/lib/session';

import AdminAnnouncementsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman pengelolaan pengumuman admin.
 *
 * Server Component: guard sesi, ambil daftar pengumuman, render client.
 */
const AdminAnnouncementsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const announcements = await AnnouncementQuery.listAnnouncements();

  return <AdminAnnouncementsClient announcements={announcements} />;
};

export default AdminAnnouncementsPage;
