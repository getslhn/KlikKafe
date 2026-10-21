'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import adminSignOutAction from '@/app/(auth)/_actions/adminSignOut';

import {
  HomeIcon,
  UsersIcon,
  TableIcon,
  CoffeeIcon,
  CalendarIcon,
  PlusIcon,
  MenuIcon,
  LogoutIcon,
  StampIcon,
  GiftIcon,
  CheckIcon,
  BellIcon,
  InfoIcon,
  ListIcon,
} from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

const navItems = [
  // `exact` menandai halaman yang hanya aktif saat pathname persis sama,
  // supaya Dasbor tidak ikut aktif di seluruh halaman di bawah /admin.
  { href: '/admin', label: 'Dasbor', icon: HomeIcon, exact: true },
  { href: '/admin/orders', label: 'Pesanan', icon: CoffeeIcon, exact: false },
  { href: '/admin/manual-orders', label: 'Pesanan Manual', icon: PlusIcon, exact: false },
  { href: '/admin/customers', label: 'Pelanggan', icon: UsersIcon, exact: false },
  { href: '/admin/bookings', label: 'Booking', icon: CalendarIcon, exact: false },
  { href: '/admin/menu', label: 'Menu', icon: MenuIcon, exact: false },
  { href: '/admin/tables', label: 'Meja', icon: TableIcon, exact: false },
  { href: '/admin/points', label: 'Poin', icon: StampIcon, exact: false },
  { href: '/admin/promos', label: 'Promo', icon: GiftIcon, exact: false },
  { href: '/admin/redemptions', label: 'Penukaran', icon: CheckIcon, exact: false },
  { href: '/admin/announcements', label: 'Pengumuman', icon: BellIcon, exact: false },
  { href: '/admin/articles', label: 'Artikel', icon: InfoIcon, exact: false },
  { href: '/admin/leaderboard', label: 'Peringkat', icon: UsersIcon, exact: false },
  { href: '/admin/audit', label: 'Audit Log', icon: ListIcon, exact: false },
] as const;

/**
 * Sidebar admin.
 * Client Component: butuh usePathname untuk highlight item aktif.
 */
const AdminSidebar = (): ReactElement => {
  const pathname = usePathname();

  return (
    <aside className="bg-surface border-border sticky top-0 flex h-screen w-66 flex-col border-r">
      {/* Logo */}
      <div className="border-border flex h-18 items-center justify-center border-b">
        <Link href="/admin" className="flex items-center gap-2">
          <CoffeeIcon className="text-primary h-8 w-8" />
          <span className="font-header text-foreground text-xl font-bold">KlikKafe</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Navigasi admin">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-button flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground/80 hover:bg-foreground/5 hover:text-foreground',
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-border space-y-3 border-t p-4">
        <p className="text-muted text-center text-xs font-medium">KlikKafe Admin v1.0</p>

        <form
          action={async (): Promise<void> => {
            await adminSignOutAction();
          }}
        >
          <button
            type="submit"
            className="rounded-button border-border text-muted hover:bg-foreground/5 hover:text-foreground flex w-full items-center justify-center gap-2 border px-3 py-2 text-sm font-medium transition-colors"
          >
            <LogoutIcon className="h-4 w-4" aria-hidden="true" />
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
};

export default AdminSidebar;
