'use client';

import { Fragment, useActionState, useState, useTransition } from 'react';

import createBookingAction, { getAvailableTablesAction } from '@/app/(customer)/_actions/booking';

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  LoaderIcon,
  TableIcon,
} from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Booking, CafeTable } from '@/@types/catalog';

type BookingClientProps = {
  /** Riwayat booking pelanggan. */
  bookings: Booking[];
};

type BookingState = ActionResult<Booking> | null;

/** Label status booking. */
const STATUS_CONFIG = {
  pending: { label: 'Menunggu Konfirmasi', color: 'text-warning', bg: 'bg-warning/10' },
  confirmed: { label: 'Dikonfirmasi', color: 'text-success', bg: 'bg-success/10' },
  rejected: { label: 'Ditolak', color: 'text-danger', bg: 'bg-danger/10' },
  completed: { label: 'Selesai', color: 'text-muted', bg: 'bg-muted/10' },
  cancelled: { label: 'Dibatalkan', color: 'text-muted', bg: 'bg-muted/10' },
} as const;

/**
 * Client component halaman booking pelanggan.
 *
 * Alur: pilih tanggal, jam, dan jumlah orang → pilih meja yang tersedia
 * → konfirmasi. Meja yang tersedia diambil dari server agar yang sudah
 * dibooking tidak ikut ditampilkan.
 */
const BookingClient = ({ bookings }: BookingClientProps): ReactElement => {
  const [step, setStep] = useState<'datetime' | 'tables' | 'confirm'>('datetime');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoading, startTransition] = useTransition();

  const resetForm = (): void => {
    setStep('datetime');
    setSelectedDate('');
    setSelectedTime('');
    setSelectedTable(null);
    setNotes('');
  };

  const [state, formAction, pending] = useActionState<BookingState, FormData>(
    async (prev, formData): Promise<BookingState> => {
      const result = await createBookingAction(prev, formData);

      // Booking berhasil dibuat: kembali ke langkah awal dengan form kosong.
      if (result.status === 'success') resetForm();

      return result;
    },
    null,
  );

  useActionToast(state);

  const today = new Date().toISOString().split('T')[0] ?? '';

  const timeSlots = [
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
  ];

  const progressSteps = [
    { label: 'Tanggal & Jam', step: 'datetime' },
    { label: 'Pilih Meja', step: 'tables' },
    { label: 'Konfirmasi', step: 'confirm' },
  ];

  const currentStepIndex = progressSteps.findIndex((entry) => entry.step === step);

  const handleNext = (): void => {
    if (step === 'datetime') {
      if (!selectedDate || !selectedTime) {
        setError('Pilih tanggal dan jam terlebih dahulu');

        return;
      }

      setError(null);

      startTransition((): void => {
        void (async (): Promise<void> => {
          const result = await getAvailableTablesAction(selectedDate, selectedTime, partySize);

          if (result.status === 'error') {
            setError(result.message);

            return;
          }

          setTables(result.data ?? []);
          setSelectedTable(null);
          setStep('tables');
        })();
      });
    }

    if (step === 'tables') {
      if (!selectedTable) {
        setError('Pilih meja terlebih dahulu');

        return;
      }

      setError(null);
      setStep('confirm');
    }
  };

  const handleBack = (): void => {
    setError(null);

    if (step === 'tables') setStep('datetime');
    else if (step === 'confirm') setStep('tables');
  };

  return (
    <div className="space-y-6 px-4 pb-24">
      {/* Header */}
      <header className="pt-6">
        <h1 className="font-header text-foreground text-2xl font-bold">Booking Meja</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">Pilih meja favorit Anda</p>
      </header>

      {/* Progress Indicator */}
      <nav className="flex items-center gap-2" aria-label="Langkah booking">
        {progressSteps.map((entry, index) => (
          <Fragment key={entry.step}>
            <button
              type="button"
              disabled={index > currentStepIndex}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1',
                index < currentStepIndex
                  ? 'text-primary hover:text-primary-hover'
                  : index === currentStepIndex
                    ? 'text-foreground'
                    : 'text-muted',
              )}
              aria-current={index === currentStepIndex ? 'step' : undefined}
            >
              <div
                className={cn(
                  'font-button flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
                  index < currentStepIndex
                    ? 'bg-primary border-primary text-surface'
                    : index === currentStepIndex
                      ? 'border-primary bg-surface text-primary'
                      : 'border-border bg-surface text-muted',
                )}
              >
                {index < currentStepIndex ? (
                  <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <span className="mt-1 text-xs font-medium">{entry.label}</span>
              {index < progressSteps.length - 1 && (
                <div
                  className={cn(
                    'absolute top-4 left-1/2 h-0.5 w-full -translate-x-1/2',
                    index < currentStepIndex ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
            </button>
          </Fragment>
        ))}
      </nav>

      {error && (
        <div
          className="bg-danger/10 border-danger/20 rounded-card text-danger flex items-center gap-2 border p-3 text-sm font-medium"
          role="alert"
        >
          <AlertCircleIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Isian langkah berjalan */}
      {step !== 'confirm' ? (
        <div className="rounded-card border-border shadow-card border bg-white p-5">
          {step === 'datetime' ? (
            <div className="space-y-5" role="group" aria-labelledby="datetime-heading">
              <h2 id="datetime-heading" className="sr-only">
                Pilih Tanggal dan Jam
              </h2>

              <div>
                <label
                  htmlFor="booking-date"
                  className="text-foreground mb-2 block text-sm font-medium"
                >
                  Tanggal
                </label>
                <div className="relative">
                  <CalendarIcon
                    className="text-muted pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    id="booking-date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    min={today}
                    className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-foreground mb-2 block text-sm font-medium">Jam</label>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih jam">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={(): void => setSelectedTime(slot)}
                      className={cn(
                        'rounded-button min-w-[72px] border px-4 py-2 text-sm font-medium transition-colors',
                        selectedTime === slot
                          ? 'bg-primary border-primary text-surface'
                          : 'bg-surface border-border text-foreground hover:bg-foreground/5',
                      )}
                      aria-pressed={selectedTime === slot}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-foreground mb-2 block text-sm font-medium">
                  Jumlah Orang
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(): void => setPartySize((value) => Math.max(1, value - 1))}
                    disabled={partySize <= 1}
                    className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 h-10 w-10 border text-lg font-semibold disabled:opacity-50"
                    aria-label="Kurangi jumlah orang"
                  >
                    −
                  </button>
                  <span className="font-header text-foreground w-12 text-center text-xl font-bold">
                    {partySize}
                  </span>
                  <button
                    type="button"
                    onClick={(): void => setPartySize((value) => Math.min(20, value + 1))}
                    disabled={partySize >= 20}
                    className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 h-10 w-10 border text-lg font-semibold disabled:opacity-50"
                    aria-label="Tambah jumlah orang"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <TablesStep
              partySize={partySize}
              selectedTable={selectedTable}
              onTableSelect={setSelectedTable}
              tables={tables}
            />
          )}
        </div>
      ) : (
        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="tableId" value={selectedTable ?? ''} />
          <input type="hidden" name="date" value={selectedDate} />
          <input type="hidden" name="time" value={selectedTime} />
          <input type="hidden" name="partySize" value={partySize} />

          <div className="rounded-card border-border shadow-card border bg-white p-5">
            <h2 className="font-header text-foreground text-base font-semibold">Detail Booking</h2>

            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-body text-muted font-medium">Tanggal</dt>
                <dd className="font-body text-foreground font-semibold">
                  {Datetime.formatDateOnly(selectedDate)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-body text-muted font-medium">Jam</dt>
                <dd className="font-body text-foreground font-semibold">{selectedTime}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-body text-muted font-medium">Jumlah Orang</dt>
                <dd className="font-body text-foreground font-semibold">{partySize} orang</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-body text-muted font-medium">Meja</dt>
                <dd className="font-header text-primary font-bold">
                  Meja {tables.find((table) => table.id === selectedTable)?.code ?? '-'}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <label
                htmlFor="booking-notes"
                className="font-header text-foreground mb-2 block text-sm font-semibold"
              >
                Catatan
              </label>
              <textarea
                id="booking-notes"
                name="notes"
                rows={3}
                maxLength={200}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Contoh: ada tamu yang datang lebih awal"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
            </div>

            {state?.fieldErrors?.['tableId'] && (
              <p className="text-danger mt-2 text-xs font-medium">{state.fieldErrors['tableId']}</p>
            )}
          </div>

          <p className="font-body text-muted text-center text-sm font-medium">
            Pastikan detail booking sudah benar. Anda bisa datang 15 menit sebelum jam.
          </p>

          <button
            type="submit"
            disabled={pending}
            className="rounded-button bg-primary text-surface font-button hover:bg-primary-hover w-full px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {pending ? (
              <>
                <LoaderIcon className="h-5 w-5 animate-spin" aria-hidden="true" />
                Memproses...
              </>
            ) : (
              <>
                Konfirmasi Booking
                <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Navigasi */}
      {step !== 'confirm' && (
        <div className="flex gap-3">
          {step !== 'datetime' && (
            <button
              type="button"
              onClick={handleBack}
              disabled={isLoading || pending}
              className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 flex-1 border px-4 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Kembali
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading || pending}
            className="rounded-button bg-primary text-surface font-button hover:bg-primary-hover flex-1 px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <LoaderIcon className="h-5 w-5 animate-spin" aria-hidden="true" />
                Memuat Meja...
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Riwayat booking */}
      {bookings.length > 0 && (
        <section aria-label="Riwayat booking" className="space-y-3">
          <h2 className="font-header text-foreground text-lg font-semibold">Booking Saya</h2>

          <ul className="space-y-3">
            {bookings.map((booking) => {
              const status = STATUS_CONFIG[booking.status];

              return (
                <li key={booking.id} className="rounded-card shadow-card border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-header text-foreground flex items-center gap-1.5 text-sm font-semibold">
                        <CalendarIcon className="text-muted h-4 w-4" aria-hidden="true" />
                        {Datetime.formatDateOnly(booking.booking_date)}
                      </p>
                      <p className="font-body text-muted mt-1 flex items-center gap-1.5 text-xs font-medium">
                        <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {Datetime.formatTime(booking.booking_time)} • {booking.party_size} orang •
                        Meja {booking.table_code ?? '-'}
                      </p>
                    </div>

                    <span
                      className={cn(
                        'rounded-pill shrink-0 px-2 py-1 text-xs font-semibold',
                        status.bg,
                        status.color,
                      )}
                    >
                      {status.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};

type TablesStepProps = {
  /** Jumlah orang pada booking. */
  partySize: number;
  /** ID meja yang dipilih. */
  selectedTable: string | null;
  /** Pemilih meja. */
  onTableSelect: (id: string) => void;
  /** Meja yang tersedia. */
  tables: CafeTable[];
};

/**
 * Langkah kedua: menampilkan meja yang tersedia.
 */
const TablesStep = ({
  partySize,
  selectedTable,
  onTableSelect,
  tables,
}: TablesStepProps): ReactElement => {
  if (tables.length === 0) {
    return (
      <div className="py-8 text-center" role="group" aria-labelledby="tables-empty-heading">
        <h2 id="tables-empty-heading" className="sr-only">
          Tidak ada meja tersedia
        </h2>
        <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <TableIcon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h3 className="font-header text-foreground text-lg font-semibold">
          Tidak ada meja tersedia
        </h3>
        <p className="font-body text-muted mt-2 text-sm font-medium">
          Semua meja untuk {partySize} orang sudah terisi. Coba ubah jam atau jumlah orang.
        </p>
      </div>
    );
  }

  return (
    <div role="group" aria-labelledby="tables-heading">
      <h2 id="tables-heading" className="sr-only">
        Pilih Meja
      </h2>

      <p className="font-body text-muted mb-4 text-sm font-medium">
        {tables.length} meja tersedia untuk {partySize} orang
      </p>

      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        role="listbox"
        aria-label="Meja tersedia"
      >
        {tables.map((table) => (
          <button
            key={table.id}
            type="button"
            role="option"
            aria-selected={selectedTable === table.id}
            onClick={(): void => onTableSelect(table.id)}
            className={cn(
              'rounded-card flex aspect-square flex-col items-center justify-center gap-2 border-2 p-4 transition-all',
              selectedTable === table.id
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-border bg-surface text-foreground hover:border-primary/50 hover:bg-primary/5',
            )}
          >
            <TableIcon
              className={cn('h-8 w-8', selectedTable === table.id ? 'text-primary' : 'text-muted')}
              aria-hidden="true"
            />
            <span className="font-header text-lg font-bold">{table.code}</span>
            <span className="font-body text-muted text-xs font-medium">{table.capacity} orang</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BookingClient;
