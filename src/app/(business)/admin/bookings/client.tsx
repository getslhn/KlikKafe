'use client';

import { useMemo, useState, useTransition } from 'react';

import updateBookingStatusAction from '@/app/(business)/_actions/updateBookingStatus';
import updateTableStatusAction from '@/app/(business)/_actions/updateTableStatus';

import { CalendarIcon, CheckCircleIcon, ClockIcon, UsersIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { toToast } from '@/helpers/toast';
import { cn } from '@/helpers/utils';
import useToast from '@/hooks/useToast';

import type { Booking, BookingStatus } from '@/@types/catalog';
import type { ToastState } from '@/stores/useToastStore';
import type { ReactElement } from 'react';

type AdminBookingsClientProps = {
  /** Booking yang ditampilkan. */
  bookings: Booking[];
};

/** Tampilan tiap status booking. */
const STATUS_CONFIG = {
  pending: { label: 'Menunggu', color: 'text-warning', bg: 'bg-warning/10' },
  confirmed: { label: 'Dikonfirmasi', color: 'text-success', bg: 'bg-success/10' },
  rejected: { label: 'Ditolak', color: 'text-danger', bg: 'bg-danger/10' },
  completed: { label: 'Selesai', color: 'text-muted', bg: 'bg-muted/10' },
  cancelled: { label: 'Dibatalkan', color: 'text-muted', bg: 'bg-muted/10' },
} as const;

/**
 * Client component daftar booking admin.
 */
const AdminBookingsClient = ({ bookings }: AdminBookingsClientProps): ReactElement => {
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((booking) => booking.status === filter)),
    [bookings, filter],
  );

  const filters: Array<{ value: BookingStatus | 'all'; label: string }> = [
    { value: 'all', label: 'Semua' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'confirmed', label: 'Dikonfirmasi' },
    { value: 'completed', label: 'Selesai' },
    { value: 'rejected', label: 'Ditolak' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Booking</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Konfirmasi, tandai meja terpakai, atau tolak permintaan booking meja
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status booking">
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
            <CalendarIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada booking</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Permintaan booking pelanggan akan muncul di sini.
          </p>
        </article>
      ) : (
        <div className="space-y-4" role="list" aria-label="Daftar booking">
          {filtered.map((booking) => (
            <BookingRow key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
};

type BookingRowProps = {
  /** Booking yang ditampilkan. */
  booking: Booking;
};

/**
 * Baris satu booking beserta kontrol statusnya.
 */
const BookingRow = ({ booking }: BookingRowProps): ReactElement => {
  const [pending, startTransition] = useTransition();
  const pushToast = useToast((state: ToastState) => state.pushToast);

  const status = STATUS_CONFIG[booking.status];

  const update = (nextStatus: BookingStatus): void => {
    const formData = new FormData();

    formData.set('bookingId', booking.id);
    formData.set('status', nextStatus);

    startTransition((): void => {
      void (async (): Promise<void> => {
        const result = await updateBookingStatusAction(null, formData);

        pushToast(toToast(result));
      })();
    });
  };

  /**
   * Menandai meja yang dipakai pelanggan (`occupied`) atau dikosongkan
   * kembali (`available`) setelah pelanggan pergi.
   *
   * @param nextStatus - status baru meja.
   */
  const updateTable = (nextStatus: 'occupied' | 'available'): void => {
    if (!booking.table_id) return;

    const formData = new FormData();

    formData.set('tableId', booking.table_id);
    formData.set('status', nextStatus);

    startTransition((): void => {
      void (async (): Promise<void> => {
        const result = await updateTableStatusAction(null, formData);

        pushToast(toToast(result));
      })();
    });
  };

  return (
    <article className="rounded-card border-border shadow-card border bg-white" role="listitem">
      <div className={cn('rounded-t-card flex items-center gap-2 px-4 py-2', status.bg)}>
        {booking.status === 'confirmed' ? (
          <CheckCircleIcon className={cn('h-4 w-4', status.color)} aria-hidden="true" />
        ) : (
          <ClockIcon className={cn('h-4 w-4', status.color)} aria-hidden="true" />
        )}
        <span className={cn('font-button text-sm font-semibold', status.color)}>
          {status.label}
        </span>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-header text-foreground text-base font-semibold">
              {booking.customer_name}
            </p>
            <p className="font-body text-muted mt-0.5 flex items-center gap-1.5 text-xs font-medium">
              <CalendarIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {Datetime.formatDateOnly(booking.booking_date)} •{' '}
              {Datetime.formatTime(booking.booking_time)}
            </p>
          </div>

          <div className="border text-right">
            <p className="font-body text-foreground flex items-center justify-end gap-1.5 text-sm font-semibold">
              <UsersIcon className="text-muted h-4 w-4" aria-hidden="true" />
              {booking.party_size} orang
            </p>
            <p className="font-header text-primary text-sm font-bold">
              Meja {booking.table_code ?? '-'}
            </p>
          </div>
        </div>

        {booking.notes && (
          <p className="font-body text-muted border-border border-t pt-3 text-xs font-medium italic">
            Catatan: {booking.notes}
          </p>
        )}

        <div className="border-border flex flex-wrap items-center gap-2 border-t pt-3">
          {booking.status === 'pending' && (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={(): void => update('confirmed')}
                className="rounded-button bg-primary text-surface font-button hover:bg-primary-hover px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Konfirmasi
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={(): void => update('rejected')}
                className="rounded-button border-danger/30 text-danger hover:bg-danger/10 px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Tolak
              </button>
            </>
          )}

          {booking.status === 'confirmed' && (
            <>
              <button
                type="button"
                disabled={pending || !booking.table_id}
                onClick={(): void => updateTable('occupied')}
                className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50"
                aria-label={`Tandai meja ${booking.table_code ?? ''} sedang dipakai`}
              >
                <UsersIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Tandai Terisi
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={(): void => update('completed')}
                className="rounded-button bg-primary text-surface font-button hover:bg-primary-hover inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50"
                aria-label="Tandai booking selesai dan kosongkan meja"
              >
                <CheckCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Tandai Selesai
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={(): void => update('cancelled')}
                className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 border px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Batalkan
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default AdminBookingsClient;
