'use client';

import { Fragment, useState } from 'react';

import {
  CalendarIcon,
  TableIcon,
  ArrowRightIcon,
  LoaderIcon,
  AlertCircleIcon,
  CheckCircleIcon,
} from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

type Table = {
  id: string;
  number: string;
  capacity: number;
  is_available: boolean;
};

const mockTables: Table[] = [
  { id: '1', number: '1', capacity: 2, is_available: true },
  { id: '2', number: '2', capacity: 2, is_available: true },
  { id: '3', number: '3', capacity: 4, is_available: true },
  { id: '4', number: '4', capacity: 4, is_available: false },
  { id: '5', number: '5', capacity: 6, is_available: true },
  { id: '6', number: '6', capacity: 6, is_available: true },
  { id: '7', number: '7', capacity: 8, is_available: false },
  { id: '8', number: '8', capacity: 4, is_available: true },
];

const BookingClient = (): ReactElement => {
  const [step, setStep] = useState<'datetime' | 'tables' | 'confirm'>('datetime');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simulate loading for step transitions
  const handleNext = async () => {
    if (step === 'datetime') {
      if (!selectedDate || !selectedTime) {
        setError('Pilih tanggal dan jam terlebih dahulu');
        return;
      }
      setError(null);
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 500));
      setIsLoading(false);
      setStep('tables');
    } else if (step === 'tables') {
      if (!selectedTable) {
        setError('Pilih meja terlebih dahulu');
        return;
      }
      setError(null);
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 500));
      setIsLoading(false);
      setStep('confirm');
    }
  };

  const handleBack = () => {
    if (step === 'tables') setStep('datetime');
    else if (step === 'confirm') setStep('tables');
  };

  const handleConfirm = async () => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    // In real app: call booking action
    alert('Booking berhasil! (Demo)');
    setStep('datetime');
    setSelectedDate('');
    setSelectedTime('');
    setSelectedTable(null);
  };

  const availableTables = mockTables.filter((t) => t.is_available && t.capacity >= partySize);

  const today = new Date().toISOString().split('T')[0];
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

  const currentStepIndex = progressSteps.findIndex((s) => s.step === step);

  return (
    <div className="space-y-6 px-4 pb-24">
      {/* Header */}
      <header className="pt-6">
        <h1 className="font-header text-foreground text-2xl font-bold">Booking Meja</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">Pilih meja favorit Anda</p>
      </header>

      {/* Progress Indicator */}
      <nav className="flex items-center gap-2" aria-label="Langkah booking">
        {progressSteps.map((s, i) => (
          <Fragment key={s.step}>
            <button
              type="button"
              disabled={i > currentStepIndex}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1',
                i < currentStepIndex
                  ? 'text-primary'
                  : i === currentStepIndex
                    ? 'text-foreground'
                    : 'text-muted',
              )}
              aria-current={i === currentStepIndex ? 'step' : undefined}
            >
              <div
                className={cn(
                  'font-button flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
                  i < currentStepIndex
                    ? 'bg-primary border-primary text-surface'
                    : i === currentStepIndex
                      ? 'border-primary bg-surface text-primary'
                      : 'border-border bg-surface text-muted',
                )}
              >
                {i < currentStepIndex ? (
                  <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span className="mt-1 text-xs font-medium">{s.label}</span>
              {i < progressSteps.length - 1 && (
                <div
                  className={cn(
                    'absolute top-4 left-1/2 h-0.5 w-full -translate-x-1/2',
                    i < currentStepIndex ? 'bg-primary' : 'bg-border',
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

      {/* Step Content */}
      <div className="rounded-card border-border shadow-card border bg-white p-5">
        {step === 'datetime' && (
          <DatetimeStep
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            partySize={partySize}
            onDateChange={setSelectedDate}
            onTimeChange={setSelectedTime}
            onPartySizeChange={setPartySize}
            minDate={today}
            timeSlots={timeSlots}
            isLoading={isLoading}
          />
        )}

        {step === 'tables' && (
          <TablesStep
            partySize={partySize}
            selectedTable={selectedTable}
            onTableSelect={setSelectedTable}
            tables={availableTables}
            isLoading={isLoading}
          />
        )}

        {step === 'confirm' && (
          <ConfirmStep
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            partySize={partySize}
            selectedTable={selectedTable}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3">
        {step !== 'datetime' && (
          <button
            type="button"
            onClick={handleBack}
            disabled={isLoading}
            className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 flex-1 border px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            Kembali
          </button>
        )}
        {step !== 'confirm' ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading}
            className="rounded-button bg-primary text-surface font-button hover:bg-primary/90 flex-1 px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <LoaderIcon className="h-5 w-5 animate-spin" aria-hidden="true" />
                Memproses...
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="rounded-button bg-primary text-surface font-button hover:bg-primary/90 flex-1 px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isLoading ? (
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
        )}
      </div>
    </div>
  );
};

/** Step 1: Pilih Tanggal, Jam, Jumlah Orang */
const DatetimeStep = ({
  selectedDate,
  selectedTime,
  partySize,
  onDateChange,
  onTimeChange,
  onPartySizeChange,
  minDate,
  timeSlots,
  isLoading,
}: {
  selectedDate: string;
  selectedTime: string;
  partySize: number;
  onDateChange: (v: string) => void;
  onTimeChange: (v: string) => void;
  onPartySizeChange: (v: number) => void;
  minDate: string;
  timeSlots: string[];
  isLoading: boolean;
}): ReactElement => (
  <div className="space-y-5" role="group" aria-labelledby="datetime-heading">
    <h2 id="datetime-heading" className="sr-only">
      Pilih Tanggal dan Jam
    </h2>

    <div>
      <label htmlFor="booking-date" className="text-foreground mb-2 block text-sm font-medium">
        Tanggal
      </label>
      <div className="relative">
        <CalendarIcon
          className="text-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="date"
          id="booking-date"
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          min={minDate}
          disabled={isLoading}
          className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none disabled:opacity-50"
        />
      </div>
    </div>

    <div>
      <label htmlFor="booking-time" className="text-foreground mb-2 block text-sm font-medium">
        Jam
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih jam">
        {timeSlots.map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => !isLoading && onTimeChange(slot)}
            disabled={isLoading}
            className={cn(
              'rounded-button min-w-[72px] border px-4 py-2 text-sm font-medium transition-colors',
              selectedTime === slot
                ? 'bg-primary border-primary text-surface'
                : 'bg-surface border-border text-foreground hover:bg-foreground/5 hover:border-primary/50',
            )}
            aria-pressed={selectedTime === slot}
          >
            {slot}
          </button>
        ))}
      </div>
    </div>

    <div>
      <label className="text-foreground mb-2 block text-sm font-medium">Jumlah Orang</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => !isLoading && partySize > 1 && onPartySizeChange(partySize - 1)}
          disabled={isLoading || partySize <= 1}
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
          onClick={() => !isLoading && partySize < 20 && onPartySizeChange(partySize + 1)}
          disabled={isLoading || partySize >= 20}
          className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 h-10 w-10 border text-lg font-semibold disabled:opacity-50"
          aria-label="Tambah jumlah orang"
        >
          +
        </button>
      </div>
    </div>
  </div>
);

/** Step 2: Pilih Meja */
const TablesStep = ({
  partySize,
  selectedTable,
  onTableSelect,
  tables,
  isLoading,
}: {
  partySize: number;
  selectedTable: string | null;
  onTableSelect: (id: string) => void;
  tables: Table[];
  isLoading: boolean;
}): ReactElement => {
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
        <button
          type="button"
          onClick={() => {}}
          className="bg-primary text-surface rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
        >
          Kembali & Ubah
        </button>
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
            onClick={() => !isLoading && onTableSelect(table.id)}
            disabled={isLoading}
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
            <span className="font-header text-lg font-bold">{table.number}</span>
            <span className="font-body text-muted text-xs font-medium">{table.capacity} orang</span>
          </button>
        ))}
      </div>
    </div>
  );
};

/** Step 3: Konfirmasi */
const ConfirmStep = ({
  selectedDate,
  selectedTime,
  partySize,
  selectedTable,
}: {
  selectedDate: string;
  selectedTime: string;
  partySize: number;
  selectedTable: string | null;
}): ReactElement => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-5" role="group" aria-labelledby="confirm-heading">
      <h2 id="confirm-heading" className="sr-only">
        Konfirmasi Booking
      </h2>

      <div className="bg-primary/5 border-primary/20 rounded-card border p-4">
        <h3 className="font-header text-primary flex items-center gap-2 text-base font-semibold">
          <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
          Detail Booking
        </h3>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="font-body text-muted font-medium">Tanggal</dt>
            <dd className="font-body text-foreground font-semibold">{formatDate(selectedDate)}</dd>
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
            <dd className="font-header text-primary font-bold">Meja {selectedTable}</dd>
          </div>
        </dl>
      </div>

      <p className="font-body text-muted text-center text-sm font-medium">
        Pastikan detail booking sudah benar. Anda bisa datang 15 menit sebelum jam.
      </p>
    </div>
  );
};

export default BookingClient;
