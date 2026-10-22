'use client';

import { useMemo, useState, useTransition } from 'react';

import updateOrderStatusAction from '@/app/(business)/_actions/updateOrderStatus';

import {
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  CoffeeIcon,
} from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/currency';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import { toToast } from '@/helpers/toast';
import useToast from '@/hooks/useToast';

import type { ReactElement } from 'react';
import type { Order, OrderStatus } from '@/@types/catalog';
import type { ToastState } from '@/stores/useToastStore';

type AdminOrdersClientProps = {
  /** Pesanan yang ditampilkan. */
  orders: Order[];
};

/** Tampilan tiap status pesanan. */
const STATUS_CONFIG = {
  pending: { label: 'Menunggu', color: 'text-warning', bg: 'bg-warning/10' },
  preparing: { label: 'Disiapkan', color: 'text-info', bg: 'bg-info/10' },
  ready: { label: 'Siap', color: 'text-success', bg: 'bg-success/10' },
  completed: { label: 'Selesai', color: 'text-muted', bg: 'bg-muted/10' },
  cancelled: { label: 'Dibatalkan', color: 'text-danger', bg: 'bg-danger/10' },
} as const;

/** Urutan status pesanan yang bisa dipilih. */
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
};

/**
 * Client component daftar pesanan admin.
 */
const AdminOrdersClient = ({ orders }: AdminOrdersClientProps): ReactElement => {
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [filter, orders],
  );

  const filters: Array<{ value: OrderStatus | 'all'; label: string }> = [
    { value: 'all', label: 'Semua' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'preparing', label: 'Disiapkan' },
    { value: 'ready', label: 'Siap' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Pesanan</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Pantau dan ubah status pesanan masuk
        </p>
      </header>

      {/* Filter status */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status pesanan">
        {filters.map((entry) => (
          <button
            key={entry.value}
            type="button"
            role="tab"
            aria-selected={filter === entry.value}
            onClick={(): void => setFilter(entry.value)}
            className={cn(
              'rounded-pill px-4 py-2 text-sm font-semibold transition-colors',
              filter === entry.value
                ? 'bg-primary text-surface hover:bg-primary-hover'
                : 'bg-surface text-muted hover:bg-foreground/5 hover:text-foreground border-border border',
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <CoffeeIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada pesanan</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pesanan yang masuk akan muncul di sini.
          </p>
        </article>
      ) : (
        <div className="space-y-4" role="list" aria-label="Daftar pesanan">
          {filtered.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

type OrderRowProps = {
  /** Pesanan yang ditampilkan. */
  order: Order;
};

/**
 * Baris satu pesanan beserta kontrol statusnya.
 */
const OrderRow = ({ order }: OrderRowProps): ReactElement => {
  const [pending, startTransition] = useTransition();
  const pushToast = useToast((state: ToastState) => state.pushToast);

  const status = STATUS_CONFIG[order.status];
  const nextStatus = NEXT_STATUS[order.status];
  const items = order.items ?? [];

  const update = (nextOrderStatus: OrderStatus, isPaid: boolean): void => {
    const formData = new FormData();

    formData.set('orderId', order.id);
    formData.set('status', nextOrderStatus);
    formData.set('isPaid', String(isPaid));

    startTransition((): void => {
      void (async (): Promise<void> => {
        const result = await updateOrderStatusAction(null, formData);

        pushToast(toToast(result));
      })();
    });
  };

  return (
    <article className="rounded-card border-border shadow-card border bg-white" role="listitem">
      <div className={cn('rounded-t-card flex items-center gap-2 px-4 py-2', status.bg)}>
        {order.status === 'pending' ? (
          <ClockIcon className={cn('h-4 w-4', status.color)} aria-hidden="true" />
        ) : order.status === 'cancelled' ? (
          <AlertCircleIcon className={cn('h-4 w-4', status.color)} aria-hidden="true" />
        ) : (
          <CheckCircleIcon className={cn('h-4 w-4', status.color)} aria-hidden="true" />
        )}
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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-header text-foreground text-base font-semibold">
              {order.order_number}
            </p>
            <p className="font-body text-muted mt-0.5 text-xs font-medium">
              {order.customer_name} • {Datetime.formatDateTime(order.created_at)}
            </p>
          </div>

          <div className="text-right">
            <p className="font-header text-foreground text-lg font-bold">
              {formatRupiah(order.total)}
            </p>
            <p className="font-body text-muted text-xs font-medium">
              {order.order_type === 'dine_in'
                ? `Makan di sini${order.table_code ? ` • Meja ${order.table_code}` : ''}`
                : 'Bawa pulang'}
            </p>
          </div>
        </div>

        <ul className="border-border space-y-1 border-t pt-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="font-body text-foreground min-w-0 flex-1 font-medium">
                {item.quantity} × {item.name}
                {item.options.length > 0 && (
                  <span className="text-muted block text-xs">
                    {item.options.map((option) => `${option.name}: ${option.value}`).join(' • ')}
                  </span>
                )}
              </span>
              <span className="font-body text-foreground shrink-0 font-semibold">
                {formatRupiah(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        {order.notes && (
          <p className="font-body text-muted border-border border-t pt-3 text-xs font-medium italic">
            Catatan: {order.notes}
          </p>
        )}

        {/* Kontrol status */}
        <div className="border-border flex flex-wrap items-center gap-2 border-t pt-3">
          {nextStatus && (
            <button
              type="button"
              disabled={pending}
              onClick={(): void => update(nextStatus, order.is_paid)}
              className="rounded-button bg-primary text-surface font-button hover:bg-primary-hover px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {nextStatus === 'preparing'
                ? 'Tandai Disiapkan'
                : nextStatus === 'ready'
                  ? 'Tandai Siap'
                  : 'Tandai Selesai'}
            </button>
          )}

          {(order.status === 'pending' || order.status === 'preparing') && (
            <button
              type="button"
              disabled={pending}
              onClick={(): void => update('cancelled', order.is_paid)}
              className="rounded-button border-danger/30 text-danger hover:bg-danger/10 px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              Batalkan
            </button>
          )}

          <button
            type="button"
            disabled={pending}
            onClick={(): void => update(order.status, !order.is_paid)}
            className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 border px-3 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {order.is_paid ? 'Tandai Belum Lunas' : 'Tandai Lunas'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default AdminOrdersClient;
