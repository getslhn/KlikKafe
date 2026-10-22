'use client';

import Link from 'next/link';

import { ArrowLeftIcon, CoffeeIcon, StampIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';
import { STAMP_GOAL, STAMP_REWARD, stampProgress } from '@/helpers/stamps';

import type { ReactElement } from 'react';

type StampClientProps = {
  /** Jumlah stamp yang sudah terkumpul. */
  stampCount: number;
};

/**
 * Client component halaman kartu stamp pelanggan.
 */
const StampClient = ({ stampCount }: StampClientProps): ReactElement => {
  const remaining = Math.max(0, STAMP_GOAL - stampCount);
  const progress = stampProgress(stampCount);
  const isFull = stampCount >= STAMP_GOAL;

  return (
    <div className="space-y-6 px-4 pb-24">
      <header className="flex items-center gap-3 pt-6">
        <Link
          href="/"
          className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
        </Link>
        <h1 className="font-header text-foreground text-2xl font-bold">Kartu Stamp</h1>
      </header>

      {/* Kartu utama */}
      <article className="rounded-card shadow-card border-primary/30 bg-primary/5 border p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-body text-muted text-sm font-medium">Stamp terkumpul</p>
            <p className="font-header text-foreground mt-1 text-3xl font-bold">
              {stampCount}
              <span className="text-muted text-lg"> / {STAMP_GOAL}</span>
            </p>
          </div>
          <div className="bg-primary text-surface flex h-16 w-16 items-center justify-center rounded-full">
            <StampIcon className="h-8 w-8" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-surface/70 rounded-pill mt-4 h-3 overflow-hidden">
          <div
            className="bg-primary rounded-pill h-full transition-all duration-300"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Kemajuan kartu stamp"
          />
        </div>

        <p className="font-body text-muted mt-3 text-xs font-medium">
          {isFull
            ? `Kartu penuh! Redeem ${STAMP_REWARD} di kasir.`
            : `Tinggal ${remaining} stamp lagi untuk ${STAMP_REWARD}.`}
        </p>
      </article>

      {/* Lokasi stamp */}
      <section aria-label="Lokasi stamp">
        <h2 className="font-header text-foreground mb-3 text-lg font-semibold">Lokasi Stamp</h2>

        <ul className="grid grid-cols-5 gap-3">
          {Array.from({ length: STAMP_GOAL }).map((_, index) => {
            const isFilled = index < stampCount;

            return (
              <li
                key={index}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-full border-2 transition-colors',
                  isFilled
                    ? 'border-primary bg-primary text-surface hover:bg-primary-hover'
                    : 'border-border bg-surface text-muted',
                )}
                aria-label={`Stamp ${index + 1} ${isFilled ? 'terisi' : 'kosong'}`}
              >
                {isFilled ? (
                  <CoffeeIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <span className="font-header text-sm font-bold">{index + 1}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Cara mengumpulkan */}
      <section aria-label="Cara mengumpulkan stamp">
        <h2 className="font-header text-foreground mb-3 text-lg font-semibold">
          Cara Mengumpulkan Stamp
        </h2>

        <ol className="space-y-3">
          {[
            'Pesan apa saja di KlikKafe.',
            'Bayar di kasir sampai pesanan selesai.',
            'Setiap pesanan selesai menambahkan 1 stamp otomatis.',
          ].map((step, index) => (
            <li
              key={step}
              className="rounded-card border-border shadow-card flex items-start gap-3 border bg-white p-4"
            >
              <span className="bg-primary/10 text-primary font-header flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                {index + 1}
              </span>
              <p className="font-body text-foreground text-sm font-medium">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default StampClient;
