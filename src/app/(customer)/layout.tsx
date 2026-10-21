import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import CustomerNav from './_components/CustomerNav';

import type { ReactElement } from 'react';

type CustomerLayoutProps = {
  children: React.ReactNode;
};

/**
 * Layout pelanggan dengan bottom navigation.
 * Server Component: guard sesi pelanggan.
 */
const CustomerLayout = async ({ children }: CustomerLayoutProps): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <main className="flex-1 overflow-auto pb-20">{children}</main>
      <CustomerNav />
    </div>
  );
};

export default CustomerLayout;
