'use client';

import Link from 'next/link';

import {
  UsersIcon,
  CoffeeIcon,
  TableIcon,
  CalendarIcon,
  PlusIcon,
  ArrowRightIcon,
} from '@/components/element/Icons';

import { formatRupiah } from '@/helpers/currency';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';
import type { DashboardStats } from '@/app/(business)/_queries/order';
import type { Order } from '@/@types/catalog';

type AdminDashboardClientProps = {
  /** Ringkasan angka untuk dasbor. */
  stats: DashboardStats;
  /** Pesanan terbaru. */
  recentOrders: Order[];
};

/** Label status pesanan. */
const STATUS_LABEL = {
  pending: 'Menunggu',
  preparing: 'Disiapkan',
  ready: 'Siap',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
} as const;

/**
 * Client component dasbor admin.
 */
const AdminDashboardClient = ({ stats, recentOrders }: AdminDashboardClientProps): ReactElement => {
  const statCards = [
    {
      label: 'Pesanan Hari Ini',
      value: stats.todayOrders.toString(),
      icon: CoffeeIcon,
      color: 'text-primary',
    },
    {
      label: 'Booking Aktif',
      value: stats.activeBookings.toString(),
      icon: CalendarIcon,
      color: 'text-warning',
    },
    {
      label: 'Pelanggan Baru',
      value: stats.newCustomers.toString(),
      icon: UsersIcon,
      color: 'text-success',
    },
    {
      label: 'Meja Tersedia',
      value: stats.availableTables.toString(),
      icon: TableIcon,
      color: 'text-info',
    },
  ] as const;

  const quickActions = [
    { href: '/admin/manual-orders', label: 'Pesanan Manual', icon: PlusIcon },
    { href: '/admin/customers', label: 'Kelola Pelanggan', icon: UsersIcon },
    { href: '/admin/bookings', label: 'Kelola Booking', icon: CalendarIcon },
    { href: '/admin/tables', label: 'Kelola Meja', icon: TableIcon },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Sapaan */}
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

      {/* Ringkasan */}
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

      {/* Aksi cepat */}
      <section aria-label="Aksi cepat">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">Aksi Cepat</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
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
            </Link>
          ))}
        </div>
      </section>

      {/* Pesanan terbaru */}
      <section aria-label="Pesanan terbaru">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-header text-foreground text-lg font-semibold">Pesanan Terbaru</h2>
          <Link
            href="/admin/orders"
            className="text-primary hover:text-primary-hover font-button inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            Lihat semua
            <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
            <p className="font-body text-muted text-sm font-medium">Belum ada pesanan masuk.</p>
          </article>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-card border-border shadow-card flex flex-wrap items-center justify-between gap-3 border bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="font-header text-foreground text-sm font-semibold">
                    {order.order_number}
                  </p>
                  <p className="font-body text-muted mt-0.5 text-xs font-medium">
                    {order.customer_name} • {Datetime.formatDateTime(order.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-header text-foreground text-sm font-bold">
                    {formatRupiah(order.total)}
                  </span>
                  <span className="rounded-pill bg-primary/10 text-primary px-2 py-1 text-xs font-semibold">
                    {STATUS_LABEL[order.status]}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboardClient;
