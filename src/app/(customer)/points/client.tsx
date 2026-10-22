'use client';

import Link from 'next/link';

import { ArrowLeftIcon, ArrowRightIcon, StampIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { POINT_TYPE_LABELS } from '@/helpers/points';

import type { ReactElement } from 'react';
import type { PointTransaction } from '@/@types/loyalty';

type CustomerPointsClientProps = {
  /** Saldo poin pelanggan. */
  balance: number;
  /** Riwayat transaksi poin pelanggan. */
  transactions: (PointTransaction & { order_number: string | null })[];
};

/**
 * Client component halaman poin pelanggan.
 */
const CustomerPointsClient = ({
  balance,
  transactions,
}: CustomerPointsClientProps): ReactElement => (
  <div className="space-y-6 px-4 pb-24">
    <header className="flex items-center gap-3 pt-6">
      <Link
        href="/"
        className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
        aria-label="Kembali ke beranda"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </Link>
      <h1 className="font-header text-foreground text-2xl font-bold">Poin Saya</h1>
    </header>

    {/* Saldo poin */}
    <article className="rounded-card shadow-card border-primary/30 bg-primary/5 border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-body text-muted text-sm font-medium">Saldo poin</p>
          <p className="font-header text-foreground mt-1 text-3xl font-bold">{balance}</p>
        </div>
        <div className="bg-primary text-surface flex h-16 w-16 items-center justify-center rounded-full">
          <StampIcon className="h-8 w-8" aria-hidden="true" />
        </div>
      </div>

      <p className="font-body text-muted mt-3 text-xs font-medium">
        Poin bertambah otomatis setiap pesananmu selesai dan bisa ditukar dengan promo.
      </p>

      <Link
        href="/promos"
        className="text-primary hover:text-primary-hover font-button mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
      >
        Lihat promo yang bisa ditukar
        <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
      </Link>
    </article>

    {/* Riwayat transaksi */}
    <section aria-label="Riwayat poin">
      <h2 className="font-header text-foreground mb-3 text-lg font-semibold">Riwayat Poin</h2>

      {transactions.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <StampIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-header text-foreground text-lg font-semibold">Belum ada transaksi</h3>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pesanan yang selesai akan menambah poinmu secara otomatis.
          </p>
        </article>
      ) : (
        <ul className="space-y-3">
          {transactions.map((transaction) => {
            const isPositive = transaction.points > 0;

            return (
              <li
                key={transaction.id}
                className="rounded-card border-border shadow-card border bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-body text-foreground text-sm font-semibold">
                      {transaction.description || POINT_TYPE_LABELS[transaction.type]}
                    </p>
                    <p className="font-body text-muted mt-1 text-xs font-medium">
                      {POINT_TYPE_LABELS[transaction.type]} •{' '}
                      {Datetime.formatDateTime(transaction.created_at)}
                    </p>
                  </div>

                  <span
                    className={
                      isPositive
                        ? 'font-header text-success text-base font-bold'
                        : 'font-header text-danger text-base font-bold'
                    }
                  >
                    {isPositive ? '+' : ''}
                    {transaction.points}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  </div>
);

export default CustomerPointsClient;
