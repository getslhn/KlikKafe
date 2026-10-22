'use client';

import Link from 'next/link';

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CoffeeIcon,
  StampIcon,
} from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/currency';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';
import type { Order } from '@/@types/catalog';

type OrdersClientProps = {
  /** Riwayat pesanan pelanggan. */
  orders: Order[];
};

/** Tampilan tiap status pesanan. */
const statusConfig = {
  pending: { label: 'Menunggu', color: 'text-warning', bg: 'bg-warning/10', icon: ClockIcon },
  preparing: { label: 'Disiapkan', color: 'text-info', bg: 'bg-info/10', icon: CoffeeIcon },
  ready: {
    label: 'Siap Diambil',
    color: 'text-success',
    bg: 'bg-success/10',
    icon: CheckCircleIcon,
  },
  completed: { label: 'Selesai', color: 'text-muted', bg: 'bg-muted/10', icon: CheckCircleIcon },
  cancelled: {
    label: 'Dibatalkan',
    color: 'text-danger',
    bg: 'bg-danger/10',
    icon: AlertCircleIcon,
  },
} as const;

/** Label tipe pesanan. */
const typeConfig = {
  dine_in: 'Makan di Sini',
  take_away: 'Bawa Pulang',
} as const;

/**
 * Client component riwayat pesanan pelanggan.
 */
const OrdersClient = ({ orders }: OrdersClientProps): ReactElement => {
  if (orders.length === 0) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="pt-6">
          <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            Riwayat dan status pesanan
          </p>
        </header>

        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <StampIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada pesanan</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pesanan Anda akan muncul di sini setelah Anda memesan.
          </p>
          <Link
            href="/menu"
            className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            Mulai Pesan
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 pb-24">
      <header className="pt-6">
        <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">Riwayat dan status pesanan</p>
      </header>

      <div className="space-y-4" role="list" aria-label="Daftar pesanan">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
};

type OrderCardProps = {
  /** Pesanan yang ditampilkan. */
  order: Order;
};

/**
 * Kartu satu pesanan beserta status dan itemnya.
 */
const OrderCard = ({ order }: OrderCardProps): ReactElement => {
  const status = statusConfig[order.status];
  const items = order.items ?? [];

  return (
    <article
      className="rounded-card border-border shadow-card overflow-hidden border bg-white"
      role="listitem"
    >
      {/* Status Banner */}
      <div className={cn('border-border flex items-center gap-2 border-b px-4 py-2', status.bg)}>
        <status.icon className={cn('h-4 w-4 shrink-0', status.color)} aria-hidden="true" />
        <span className={cn('font-button text-sm font-semibold', status.color)}>
          {status.label}
        </span>
        {order.is_paid && (
          <span className="rounded-pill bg-success/10 text-success ml-auto px-2 py-0.5 text-xs font-semibold">
            Lunas
          </span>
        )}
      </div>

      <div className="space-y-3 p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-header text-foreground text-base font-semibold">
              {order.order_number}
            </p>
            <p className="font-body text-muted text-xs font-medium">
              {Datetime.formatDateTime(order.created_at)}
            </p>
          </div>
          <span
            className={cn(
              'rounded-pill shrink-0 px-2 py-1 text-xs font-semibold',
              order.order_type === 'dine_in'
                ? 'bg-primary/10 text-primary'
                : 'bg-info/10 text-info',
            )}
          >
            {typeConfig[order.order_type]}
            {order.table_code ? ` • ${order.table_code}` : ''}
          </span>
        </div>

        {/* Items */}
        <div className="border-border space-y-2 border-t pt-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-body text-foreground truncate text-sm font-medium">
                  {item.name}
                </p>
                <p className="font-body text-muted text-xs font-medium">
                  {item.quantity} × {formatRupiah(item.price)}
                </p>
                {item.options.length > 0 && (
                  <p className="font-body text-muted text-xs font-medium">
                    {item.options.map((option) => `${option.name}: ${option.value}`).join(' • ')}
                  </p>
                )}
                {item.notes && (
                  <p className="font-body text-muted text-xs font-medium italic">
                    Catatan: {item.notes}
                  </p>
                )}
              </div>
              <span className="font-body text-foreground shrink-0 text-sm font-semibold">
                {formatRupiah(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-border flex items-center justify-between border-t pt-3">
          <div className="flex items-center gap-2">
            <span className="font-body text-muted text-sm font-medium">Total</span>
            <span className="font-header text-foreground text-lg font-bold">
              {formatRupiah(order.total)}
            </span>
          </div>

          <span className="font-body text-muted text-xs font-medium">
            {order.status === 'ready' && !order.is_paid
              ? 'Silakan bayar di kasir'
              : order.status === 'ready'
                ? 'Silakan ambil pesanan Anda'
                : ''}
          </span>
        </div>
      </div>
    </article>
  );
};

export default OrdersClient;
