'use client';

import Link from 'next/link';

import { ArrowLeftIcon, StampIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';
import type { LeaderboardEntry } from '@/@types/loyalty';

type CustomerLeaderboardClientProps = {
  /** Peringkat teratas pelanggan. */
  entries: LeaderboardEntry[];
  /** Apakah papan peringkat dinyalakan admin. */
  isVisible: boolean;
  /** ID pengguna yang sedang membuka halaman. */
  currentUserId: string;
};

/**
 * Client component halaman papan peringkat pelanggan.
 */
const CustomerLeaderboardClient = ({
  entries,
  isVisible,
  currentUserId,
}: CustomerLeaderboardClientProps): ReactElement => (
  <div className="space-y-6 px-4 pb-24">
    <header className="flex items-center gap-3 pt-6">
      <Link
        href="/"
        className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
        aria-label="Kembali ke beranda"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </Link>
      <h1 className="font-header text-foreground text-2xl font-bold">Papan Peringkat</h1>
    </header>

    {!isVisible ? (
      <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
        <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <StampIcon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-header text-foreground text-lg font-semibold">
          Papan peringkat sedang disembunyikan
        </h2>
        <p className="font-body text-muted mt-2 text-sm font-medium">
          Cafe sedang menutup papan peringkat untuk sementara. Cek lagi nanti ya.
        </p>
      </article>
    ) : entries.length === 0 ? (
      <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
        <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <StampIcon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-header text-foreground text-lg font-semibold">Belum ada peringkat</h2>
        <p className="font-body text-muted mt-2 text-sm font-medium">
          Papan peringkat terisi setelah pelanggan mengumpulkan poin.
        </p>
      </article>
    ) : (
      <ol className="space-y-3">
        {entries.map((entry) => {
          const isMe = entry.user_id === currentUserId;

          return (
            <li
              key={entry.user_id}
              className={cn(
                'rounded-card border-border shadow-card flex items-center gap-3 border bg-white p-4',
                isMe && 'border-primary/50 bg-primary/5',
              )}
            >
              <span
                className={cn(
                  'font-header flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                  entry.rank === 1
                    ? 'bg-warning/20 text-warning'
                    : entry.rank === 2
                      ? 'bg-muted/20 text-muted'
                      : entry.rank === 3
                        ? 'bg-accent/10 text-accent'
                        : 'bg-primary/10 text-primary',
                )}
              >
                {entry.rank}
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-body text-foreground text-sm font-semibold">
                  {entry.name}
                  {isMe ? ' (Anda)' : ''}
                </p>
                <p className="font-body text-muted text-xs font-medium">{entry.balance} poin</p>
              </div>
            </li>
          );
        })}
      </ol>
    )}
  </div>
);

export default CustomerLeaderboardClient;
