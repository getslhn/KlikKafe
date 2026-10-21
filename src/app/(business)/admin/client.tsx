'use client';

import {
  UsersIcon,
  CoffeeIcon,
  TableIcon,
  CalendarIcon,
  PlusIcon,
} from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

const statCards = [
  { label: 'Pesanan Hari Ini', value: '—', icon: CoffeeIcon, color: 'text-primary' },
  { label: 'Booking Aktif', value: '—', icon: CalendarIcon, color: 'text-warning' },
  { label: 'Pelanggan Baru', value: '—', icon: UsersIcon, color: 'text-success' },
  { label: 'Meja Tersedia', value: '—', icon: TableIcon, color: 'text-info' },
] as const;

const quickActions = [
  { href: '/admin/manual-orders', label: 'Pesanan Manual', icon: PlusIcon },
  { href: '/admin/customers', label: 'Kelola Pelanggan', icon: UsersIcon },
  { href: '/admin/bookings', label: 'Kelola Booking', icon: CalendarIcon },
  { href: '/admin/tables', label: 'Kelola Meja', icon: TableIcon },
] as const;

/**
 * Client component dasbor admin.
 */
const AdminDashboardClient = (): ReactElement => {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="rounded-card border-border shadow-card border bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-header text-foreground text-2xl font-bold">
              Selamat datang, Admin
            </h1>
            <p className="font-body text-muted mt-1 text-sm font-medium">
              Kelola pesanan, booking, dan pelanggan KlikKafe
            </p>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section aria-label="Ringkasan hari ini">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          Ringkasan Hari Ini
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((stat) => (
            <article
              key={stat.label}
              className="rounded-card border-border shadow-card hover:shadow-card-hover border bg-white p-5 transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-body text-muted text-sm font-medium">{stat.label}</p>
                  <p className="font-header text-foreground mt-1 text-2xl font-bold">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={cn(
                    'bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full',
                    stat.color,
                  )}
                >
                  <stat.icon className="h-6 w-6" aria-hidden="true" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Aksi cepat">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">Aksi Cepat</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {quickActions.map((action) => (
            <a
              key={action.href}
              href={action.href}
              className="rounded-card border-border shadow-card hover:shadow-card-hover hover:border-primary/50 flex flex-col items-center gap-3 border bg-white p-5 text-center transition-all"
            >
              <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
                <action.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="font-body text-foreground text-sm font-semibold">
                {action.label}
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardClient;
