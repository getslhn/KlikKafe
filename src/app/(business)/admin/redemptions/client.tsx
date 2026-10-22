'use client';

import { useActionState } from 'react';

import updateRedemptionStatusAction from '@/app/(business)/_actions/updateRedemptionStatus';

import { CheckIcon, GiftIcon, XIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import { REDEMPTION_STATUS_LABELS, isRedemptionProcessable } from '@/helpers/promoStatus';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Redemption, RedemptionView } from '@/@types/promo';

type AdminRedemptionsClientProps = {
  /** Daftar penukaran promo. */
  redemptions: RedemptionView[];
};

type RedemptionState = ActionResult<Redemption> | null;

type RedemptionRowProps = {
  /** Penukaran yang ditampilkan. */
  redemption: RedemptionView;
};

/**
 * Baris penukaran dengan aksi terima atau tolak.
 */
const RedemptionRow = ({ redemption }: RedemptionRowProps): ReactElement => {
  const [state, formAction, pending] = useActionState<RedemptionState, FormData>(
    updateRedemptionStatusAction,
    null,
  );

  useActionToast(state);

  const isProcessable = isRedemptionProcessable(redemption.status);

  return (
    <tr>
      <td className="font-body text-foreground px-4 py-3 font-medium">
        {redemption.customer_name}
      </td>
      <td className="font-body text-muted px-4 py-3">{redemption.promo_name}</td>
      <td className="font-body text-muted px-4 py-3">{redemption.points_cost} poin</td>
      <td className="px-4 py-3">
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
      </td>
      <td className="font-body text-muted px-4 py-3">
        {Datetime.formatDateTime(redemption.created_at)}
      </td>
      <td className="px-4 py-3">
        {isProcessable ? (
          <div className="flex flex-wrap gap-2">
            <form action={formAction} noValidate>
              <input type="hidden" name="redemptionId" value={redemption.id} />
              <input type="hidden" name="status" value="fulfilled" />
              <button
                type="submit"
                disabled={pending}
                className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <CheckIcon className="h-4 w-4" aria-hidden="true" />
                Terima
              </button>
            </form>

            <form action={formAction} noValidate>
              <input type="hidden" name="redemptionId" value={redemption.id} />
              <input type="hidden" name="status" value="rejected" />
              <button
                type="submit"
                disabled={pending}
                className="border-border text-danger hover:border-danger hover:bg-danger/10 rounded-button font-button inline-flex items-center gap-1 border px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <XIcon className="h-4 w-4" aria-hidden="true" />
                Tolak
              </button>
            </form>
          </div>
        ) : (
          <span className="font-body text-muted text-xs font-medium">Sudah diproses</span>
        )}
      </td>
    </tr>
  );
};

/**
 * Client component halaman penukaran promo admin.
 */
const AdminRedemptionsClient = ({ redemptions }: AdminRedemptionsClientProps): ReactElement => (
  <div className="space-y-6">
    <header>
      <h1 className="font-header text-foreground text-2xl font-bold">Penukaran Promo</h1>
      <p className="font-body text-muted mt-1 text-sm font-medium">
        Terima penukaran promo atau tolak bila promo tidak bisa dipenuhi.
      </p>
    </header>

    {redemptions.length === 0 ? (
      <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
        <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <GiftIcon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-header text-foreground text-lg font-semibold">Belum ada penukaran</h2>
        <p className="font-body text-muted mt-2 text-sm font-medium">
          Penukaran promo pelanggan akan muncul di sini.
        </p>
      </article>
    ) : (
      <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
        <table className="w-full text-center text-sm">
          <thead className="bg-muted/10 text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Pelanggan
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Promo
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Poin
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Waktu
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {redemptions.map((redemption) => (
              <RedemptionRow key={redemption.id} redemption={redemption} />
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default AdminRedemptionsClient;
