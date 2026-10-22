'use client';

import { useActionState } from 'react';

import adjustPointsAction from '@/app/(business)/_actions/adjustPoints';
import updatePointRuleAction from '@/app/(business)/_actions/updatePointRule';

import { CheckCircleIcon, StampIcon, UsersIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import { POINT_TYPE_LABELS } from '@/helpers/points';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { CustomerPointBalance, PointRule, PointTransactionView } from '@/@types/loyalty';

type AdminPointsClientProps = {
  /** Aturan poin yang berlaku. */
  rules: PointRule[];
  /** Saldo poin pelanggan. */
  balances: CustomerPointBalance[];
  /** Transaksi poin terbaru. */
  transactions: PointTransactionView[];
};

type RuleState = ActionResult<PointRule> | null;
type AdjustState = ActionResult | null;

type PointRuleRowProps = {
  /** Aturan poin yang ditampilkan. */
  rule: PointRule;
};

/**
 * Form ubah nilai poin pada satu aturan poin.
 */
const PointRuleRow = ({ rule }: PointRuleRowProps): ReactElement => {
  const [state, formAction, pending] = useActionState<RuleState, FormData>(
    updatePointRuleAction,
    null,
  );

  useActionToast(state);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="code" value={rule.code} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-body text-foreground text-sm font-semibold">{rule.label}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked={rule.is_active}
              className="accent-primary h-4 w-4"
            />
            Aktif
          </label>

          <input
            type="number"
            name="points"
            min={0}
            max={1000}
            defaultValue={rule.points}
            aria-label={`Nilai poin untuk ${rule.label}`}
            className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-24 border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
          />

          <button
            type="submit"
            disabled={pending}
            className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button px-3 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {pending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </div>

      {state?.fieldErrors?.['points'] && (
        <p className="text-danger text-xs font-medium">{state.fieldErrors['points']}</p>
      )}
    </form>
  );
};

type CustomerPointsRowProps = {
  /** Pelanggan yang ditampilkan. */
  customer: CustomerPointBalance;
};

/**
 * Form kirim poin manual untuk satu pelanggan.
 */
const CustomerPointsRow = ({ customer }: CustomerPointsRowProps): ReactElement => {
  const [state, formAction, pending] = useActionState<AdjustState, FormData>(
    adjustPointsAction,
    null,
  );

  useActionToast(state);

  return (
    <tr>
      <td className="font-body text-foreground px-4 py-3 font-medium">{customer.name}</td>
      <td className="font-body text-muted px-4 py-3">{customer.phone}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            'rounded-pill px-2 py-0.5 text-xs font-semibold',
            customer.balance > 0 ? 'bg-primary/10 text-primary' : 'bg-muted/10 text-muted',
          )}
        >
          {customer.balance}
        </span>
      </td>
      <td className="px-4 py-3">
        <form action={formAction} className="flex flex-wrap items-center gap-2" noValidate>
          <input type="hidden" name="userId" value={customer.user_id} />

          <input
            type="number"
            name="points"
            placeholder="+10"
            aria-label={`Jumlah poin untuk ${customer.name}`}
            className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-20 border px-2 py-1.5 text-xs focus:ring-2 focus:outline-none"
          />

          <input
            type="text"
            name="description"
            placeholder="Alasan"
            aria-label={`Alasan poin untuk ${customer.name}`}
            className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-36 border px-2 py-1.5 text-xs focus:ring-2 focus:outline-none"
          />

          <button
            type="submit"
            disabled={pending}
            className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
          >
            {pending ? '...' : 'Kirim'}
          </button>

          {state?.fieldErrors?.['points'] && (
            <p className="text-danger w-full text-xs font-medium">{state.fieldErrors['points']}</p>
          )}

          {state?.fieldErrors?.['description'] && (
            <p className="text-danger w-full text-xs font-medium">
              {state.fieldErrors['description']}
            </p>
          )}
        </form>
      </td>
    </tr>
  );
};

/**
 * Client component halaman poin admin.
 */
const AdminPointsClient = ({
  rules,
  balances,
  transactions,
}: AdminPointsClientProps): ReactElement => (
  <div className="space-y-6">
    <header>
      <h1 className="font-header text-foreground text-2xl font-bold">Poin Loyalitas</h1>
      <p className="font-body text-muted mt-1 text-sm font-medium">
        Atur nilai poin, kirim poin manual, dan pantau transaksi pelanggan.
      </p>
    </header>

    {/* Aturan poin */}
    <section
      className="rounded-card border-border shadow-card space-y-4 border bg-white p-5"
      aria-label="Aturan poin"
    >
      <div className="flex items-center gap-2">
        <StampIcon className="text-primary h-5 w-5" aria-hidden="true" />
        <h2 className="font-header text-foreground text-lg font-semibold">Aturan Poin</h2>
      </div>

      {rules.length === 0 ? (
        <p className="font-body text-muted text-sm font-medium">Belum ada aturan poin.</p>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <PointRuleRow key={rule.id} rule={rule} />
          ))}
        </div>
      )}
    </section>

    {/* Poin pelanggan */}
    <section className="space-y-3" aria-label="Poin pelanggan">
      <div className="flex items-center gap-2">
        <UsersIcon className="text-primary h-5 w-5" aria-hidden="true" />
        <h2 className="font-header text-foreground text-lg font-semibold">Poin Pelanggan</h2>
      </div>

      {balances.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <p className="font-body text-muted text-sm font-medium">Belum ada pelanggan terdaftar.</p>
        </article>
      ) : (
        <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
          <table className="w-full text-center text-sm">
            <thead className="bg-muted/10 text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Nama
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Nomor HP
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Saldo
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Kirim / Tarik Poin
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {balances.map((customer) => (
                <CustomerPointsRow key={customer.user_id} customer={customer} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

    {/* Transaksi terbaru */}
    <section className="space-y-3" aria-label="Transaksi poin">
      <div className="flex items-center gap-2">
        <CheckCircleIcon className="text-primary h-5 w-5" aria-hidden="true" />
        <h2 className="font-header text-foreground text-lg font-semibold">Transaksi Terbaru</h2>
      </div>

      {transactions.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <p className="font-body text-muted text-sm font-medium">Belum ada transaksi poin.</p>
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
                  Keterangan
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Jenis
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Poin
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Waktu
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {transactions.map((transaction) => {
                const isPositive = transaction.points > 0;

                return (
                  <tr key={transaction.id}>
                    <td className="font-body text-foreground px-4 py-3 font-medium">
                      {transaction.customer_name}
                    </td>
                    <td className="font-body text-muted px-4 py-3 text-left">
                      {transaction.description || '-'}
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {POINT_TYPE_LABELS[transaction.type]}
                    </td>
                    <td
                      className={cn(
                        'px-4 py-3 font-semibold',
                        isPositive ? 'text-success' : 'text-danger',
                      )}
                    >
                      {isPositive ? '+' : ''}
                      {transaction.points}
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {Datetime.formatDateTime(transaction.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
);

export default AdminPointsClient;
