'use client';

import { useState, useEffect } from 'react';

import {
  StampIcon,
  CoffeeIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowRightIcon,
} from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

type Order = {
  id: string;
  order_number: string;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  type: 'dine_in' | 'take_away';
  total: number;
  items: Array<{ name: string; qty: number; price: number }>;
  created_at: string;
  paid: boolean;
};

const mockOrders: Order[] = [
  {
    id: '1',
    order_number: 'ORD-20241215-001',
    status: 'ready',
    type: 'dine_in',
    total: 73000,
    items: [
      { name: 'Cappuccino', qty: 2, price: 25000 },
      { name: 'Croissant', qty: 1, price: 22000 },
    ],
    created_at: '2024-12-15T10:30:00Z',
    paid: false,
  },
  {
    id: '2',
    order_number: 'ORD-20241214-005',
    status: 'completed',
    type: 'take_away',
    total: 48000,
    items: [
      { name: 'Espresso', qty: 1, price: 18000 },
      { name: 'Matcha Latte', qty: 1, price: 28000 },
    ],
    created_at: '2024-12-14T15:45:00Z',
    paid: true,
  },
  {
    id: '3',
    order_number: 'ORD-20241213-002',
    status: 'cancelled',
    type: 'dine_in',
    total: 55000,
    items: [
      { name: 'Latte', qty: 1, price: 25000 },
      { name: 'Nasi Goreng', qty: 1, price: 35000 },
    ],
    created_at: '2024-12-13T12:00:00Z',
    paid: false,
  },
];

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

const typeConfig = {
  dine_in: { label: 'Makan di Sini', icon: CoffeeIcon },
  take_away: { label: 'Bawa Pulang', icon: CoffeeIcon },
} as const;

const OrdersClient = (): ReactElement => {
  const [loadState, setLoadState] = useState<{ ready: boolean; error: string | null }>({
    ready: false,
    error: null,
  });
  const [orders] = useState<Order[]>(mockOrders);

  const isLoading = !loadState.ready;
  const error = loadState.error;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadState({ ready: true, error: null });
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="flex items-center justify-between pt-6">
          <div>
            <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
            <p className="font-body text-muted mt-1 text-sm font-medium">
              Riwayat dan status pesanan
            </p>
          </div>
          <div className="rounded-button border-border bg-surface h-10 w-10 animate-pulse border" />
        </header>
        <div className="space-y-4" aria-busy="true" aria-label="Memuat pesanan">
          {Array.from({ length: 3 }).map((_, i) => (
            <article
              key={i}
              className="rounded-card border-border shadow-card animate-pulse border bg-white p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="bg-muted/50 h-5 w-1/3 rounded" />
                  <div className="bg-muted/50 h-4 w-1/4 rounded" />
                  <div className="bg-muted/50 h-4 w-1/2 rounded" />
                </div>
                <div className="rounded-button bg-muted/50 h-8 w-24 shrink-0" />
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="pt-6">
          <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            Riwayat dan status pesanan
          </p>
        </header>
        <article className="rounded-card border-danger shadow-card border bg-white p-6 text-center">
          <div className="bg-danger/10 text-danger mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full">
            <AlertCircleIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">
            Gagal Memuat Pesanan
          </h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary text-surface rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            Coba Lagi
          </button>
        </article>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="flex items-center justify-between pt-6">
          <div>
            <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
            <p className="font-body text-muted mt-1 text-sm font-medium">
              Riwayat dan status pesanan
            </p>
          </div>
        </header>
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <StampIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada pesanan</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pesanan Anda akan muncul di sini setelah Anda memesan.
          </p>
          <a
            href="/menu"
            className="bg-primary text-surface rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            Mulai Pesan
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 pb-24">
      <header className="flex items-center justify-between pt-6">
        <div>
          <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Saya</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            Riwayat dan status pesanan
          </p>
        </div>
      </header>

      <div className="space-y-4" role="list" aria-label="Daftar pesanan">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
};

const OrderCard = ({ order }: { order: Order }): ReactElement => {
  const status = statusConfig[order.status];
  const type = typeConfig[order.type];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return (
      date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }) +
      ' ' +
      date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    );
  };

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
        {order.paid && (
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
              {formatDate(order.created_at)}
            </p>
          </div>
          <span
            className={cn(
              'rounded-pill shrink-0 px-2 py-1 text-xs font-semibold',
              order.type === 'dine_in' ? 'bg-primary/10 text-primary' : 'bg-info/10 text-info',
            )}
          >
            <type.icon className="mr-1 inline-block h-3 w-3 align-middle" aria-hidden="true" />
            {type.label}
          </span>
        </div>

        {/* Items */}
        <div className="border-border space-y-2 border-t pt-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-body text-foreground truncate text-sm font-medium">
                  {item.name}
                </p>
                <p className="font-body text-muted text-xs font-medium">
                  {item.qty} × Rp {item.price.toLocaleString('id-ID')}
                </p>
              </div>
              <span className="font-body text-foreground shrink-0 text-sm font-semibold">
                Rp {(item.qty * item.price).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-border flex items-center justify-between border-t pt-3">
          <div className="flex items-center gap-2">
            <span className="font-body text-muted text-sm font-medium">Total</span>
            <span className="font-header text-foreground text-lg font-bold">
              Rp {order.total.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {order.status === 'ready' && !order.paid && (
              <button
                type="button"
                className="rounded-button bg-primary text-surface font-button hover:bg-primary/90 px-3 py-1.5 text-xs font-semibold"
              >
                Bayar di Kasir
              </button>
            )}
            {order.status === 'ready' && order.paid && (
              <button
                type="button"
                className="rounded-button bg-success text-surface font-button hover:bg-success/90 px-3 py-1.5 text-xs font-semibold"
              >
                Ambil Pesanan
              </button>
            )}
            <button
              type="button"
              className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 border px-3 py-1.5 text-xs font-semibold"
            >
              Detail
              <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default OrdersClient;
