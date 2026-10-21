import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as BookingQuery from '@/app/(customer)/_queries/booking';

import BookingClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman booking meja pelanggan.
 * Server Component: guard sesi, ambil riwayat booking, render client.
 */
const BookingPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const bookings = await BookingQuery.listMyBookings(user.id);

  return <BookingClient bookings={bookings} />;
};

export default BookingPage;
