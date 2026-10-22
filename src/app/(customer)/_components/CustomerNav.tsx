'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { HomeIcon, CoffeeIcon, CalendarIcon, StampIcon } from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

const navItems = [
  { href: '/', label: 'Beranda', icon: HomeIcon },
  { href: '/menu', label: 'Menu', icon: CoffeeIcon },
  { href: '/booking', label: 'Booking', icon: CalendarIcon },
  { href: '/orders', label: 'Pesanan', icon: StampIcon },
] as const;

/**
 * Bottom navigation pelanggan.
 * Client Component: butuh usePathname untuk highlight item aktif.
 */
const CustomerNav = (): ReactElement => {
  const pathname = usePathname();

  return (
    <nav
      className="bg-surface border-border fixed right-0 bottom-0 left-0 z-50 border-t"
      aria-label="Navigasi utama"
    >
      <div className="flex h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-1 px-2 transition-colors',
                isActive
                  ? 'text-primary hover:text-primary-hover'
                  : 'text-muted hover:text-foreground',
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className="h-6 w-6" aria-hidden="true" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default CustomerNav;
