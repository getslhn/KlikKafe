import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as BookingQuery from '@/app/(customer)/_queries/booking';
import * as OrderQuery from '@/app/(customer)/_queries/order';
import * as PointsQuery from '@/app/(customer)/_queries/points';
import * as ProfileQuery from '@/app/(customer)/_queries/profile';

import CustomerHomeClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman beranda pelanggan.
 * Server Component: guard sesi, ambil data pelanggan, render client.
 */
const CustomerHomePage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const [profile, orders, bookings, pointBalance] = await Promise.all([
    ProfileQuery.getCustomerProfile(user.id),
    OrderQuery.listMyOrders(user.id),
    BookingQuery.listMyBookings(user.id),
    PointsQuery.getPointBalance(user.id),
  ]);

  const today = new Date().toISOString().split('T')[0] ?? '';

  const upcomingBooking = bookings.find(
    (booking) =>
      booking.booking_date >= today &&
      (booking.status === 'pending' || booking.status === 'confirmed'),
  );

  return (
    <CustomerHomeClient
      userName={profile?.name ?? user.name}
      stampCount={profile?.stamp_count ?? 0}
      pointBalance={pointBalance}
      lastOrder={orders[0] ?? null}
      upcomingBooking={upcomingBooking ?? null}
    />
  );
};

export default CustomerHomePage;
