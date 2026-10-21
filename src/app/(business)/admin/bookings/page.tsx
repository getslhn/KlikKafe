import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as BookingQuery from '@/app/(business)/_queries/booking';

import AdminBookingsClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman daftar booking admin.
 * Server Component: guard sesi, ambil booking, render client.
 */
const AdminBookingsPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const bookings = await BookingQuery.listBookings({ status: null, limit: 100 });

  return <AdminBookingsClient bookings={bookings} />;
};

export default AdminBookingsPage;
