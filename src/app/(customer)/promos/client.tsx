'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import redeemPromoAction from '@/app/(customer)/_actions/redeemPromo';

import { ArrowLeftIcon, GiftIcon, StampIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import { REDEMPTION_STATUS_LABELS } from '@/helpers/promoStatus';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Promo, Redemption } from '@/@types/promo';

type CustomerPromosClientProps = {
  /** Saldo poin pelanggan. */
  balance: number;
  /** Promo aktif yang bisa ditukar. */
  promos: Promo[];
  /** Riwayat penukaran pelanggan. */
  redemptions: Redemption[];
};

type RedeemState = ActionResult<Redemption> | null;

type PromoCardProps = {
  /** Promo yang ditampilkan. */
  promo: Promo;
  /** Saldo poin pelanggan. */
  balance: number;
};

/**
 * Kartu satu promo dengan tombol tukar.
 */
const PromoCard = ({ promo, balance }: PromoCardProps): ReactElement => {
  const [state, formAction, pending] = useActionState<RedeemState, FormData>(
    redeemPromoAction,
    null,
  );

  useActionToast(state);

  const canRedeem = balance >= promo.points_cost && promo.stock > 0;

  return (
    <article className="rounded-card border-border shadow-card border bg-white p-4">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
          <GiftIcon className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-header text-foreground text-base font-semibold">{promo.name}</h3>
          {promo.description ? (
            <p className="font-body text-muted mt-1 text-xs font-medium">{promo.description}</p>
          ) : null}
          <p className="font-body text-muted mt-1 text-xs font-medium">
            Sisa stok: {promo.stock} • Biaya {promo.points_cost} poin
          </p>
        </div>
      </div>

      <form action={formAction} className="mt-3" noValidate>
        <input type="hidden" name="promoId" value={promo.id} />
        <button
          type="submit"
          disabled={!canRedeem || pending}
          className={cn(
            'font-button rounded-button w-full px-4 py-2.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50',
            canRedeem ? 'bg-primary text-surface hover:bg-primary-hover' : 'bg-muted/20 text-muted',
          )}
        >
          {pending
            ? 'Menukar...'
            : canRedeem
              ? 'Tukar Poin'
              : balance < promo.points_cost
                ? 'Poin Tidak Cukup'
                : 'Stok Habis'}
        </button>
      </form>

      {state?.status === 'error' && state.message && !state.fieldErrors && (
        <p className="text-danger mt-2 text-xs font-medium">{state.message}</p>
      )}
    </article>
  );
};

/**
 * Client component halaman promo pelanggan.
 */
const CustomerPromosClient = ({
  balance,
  promos,
  redemptions,
}: CustomerPromosClientProps): ReactElement => (
  <div className="space-y-6 px-4 pb-24">
    <header className="flex items-center gap-3 pt-6">
      <Link
        href="/"
        className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
        aria-label="Kembali ke beranda"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </Link>
      <h1 className="font-header text-foreground text-2xl font-bold">Promo</h1>
    </header>

    {/* Saldo poin */}
    <article className="rounded-card border-border shadow-card flex items-center justify-between border bg-white p-5">
      <div>
        <p className="font-body text-muted text-sm font-medium">Saldo poin</p>
        <p className="font-header text-foreground mt-1 text-2xl font-bold">{balance}</p>
      </div>
      <div className="bg-primary/10 text-primary flex h-14 w-14 items-center justify-center rounded-full">
        <StampIcon className="h-7 w-7" aria-hidden="true" />
      </div>
    </article>

    {/* Daftar promo */}
    <section aria-label="Daftar promo">
      <h2 className="font-header text-foreground mb-3 text-lg font-semibold">Promo Tersedia</h2>

      {promos.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <GiftIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-header text-foreground text-lg font-semibold">Belum ada promo</h3>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Promo baru akan tampil di sini setelah cafe membuatnya.
          </p>
        </article>
      ) : (
        <ul className="space-y-3">
          {promos.map((promo) => (
            <li key={promo.id}>
              <PromoCard promo={promo} balance={balance} />
            </li>
          ))}
        </ul>
      )}
    </section>

    {/* Riwayat penukaran */}
    <section aria-label="Riwayat penukaran">
      <h2 className="font-header text-foreground mb-3 text-lg font-semibold">Riwayat Tukar</h2>

      {redemptions.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <p className="font-body text-muted text-sm font-medium">
            Belum ada promo yang pernah ditukar.
          </p>
        </article>
      ) : (
        <ul className="space-y-3">
          {redemptions.map((redemption) => (
            <li
              key={redemption.id}
              className="rounded-card border-border shadow-card border bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-body text-foreground text-sm font-semibold">
                    {redemption.promo_name}
                  </p>
                  <p className="font-body text-muted mt-1 text-xs font-medium">
                    {Datetime.formatDateTime(redemption.created_at)} • -{redemption.points_cost}{' '}
                    poin
                  </p>
                </div>

                <span
                  className={cn(
                    'rounded-pill px-2 py-0.5 text-xs font-semibold',
                    redemption.status === 'fulfilled'
                      ? 'bg-success/10 text-success'
                      : redemption.status === 'rejected'
                        ? 'bg-danger/10 text-danger'
                        : 'bg-warning/10 text-warning',
                  )}
                >
                  {REDEMPTION_STATUS_LABELS[redemption.status]}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  </div>
);

export default CustomerPromosClient;
