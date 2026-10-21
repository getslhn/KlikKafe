import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import AdminSidebar from './_components/AdminSidebar';

import type { ReactElement } from 'react';

type AdminLayoutProps = {
  children: React.ReactNode;
};

/**
 * Layout admin dengan sidebar.
 * Server Component: guard sesi admin.
 */
const AdminLayout = async ({ children }: AdminLayoutProps): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  return (
    <div className="bg-background flex min-h-screen">
      <AdminSidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="bg-surface border-border sticky top-0 z-10 h-18 border-b">
          <div className="flex h-full items-center justify-between px-6">
            <h1 className="font-header text-foreground text-lg font-bold">Dasbor Admin</h1>
            <div className="flex items-center gap-4">
              <span className="text-muted hidden text-sm font-medium sm:block">Admin KlikKafe</span>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6 sm:p-8">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
