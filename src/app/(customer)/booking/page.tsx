import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import BookingClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman booking meja pelanggan.
 * Server Component: guard sesi, render client.
 */
const BookingPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  return <BookingClient />;
};

export default BookingPage;
