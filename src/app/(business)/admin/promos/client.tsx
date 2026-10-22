'use client';

import { useActionState, useState } from 'react';

import savePromoAction from '@/app/(business)/_actions/savePromo';

import { EditIcon, GiftIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Promo } from '@/@types/promo';

type AdminPromosClientProps = {
  /** Daftar promo. */
  promos: Promo[];
};

type SavePromoState = ActionResult<Promo> | null;

/**
 * Client component halaman promo admin.
 */
const AdminPromosClient = ({ promos }: AdminPromosClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<SavePromoState, FormData>(
    savePromoAction,
    null,
  );
  const [editing, setEditing] = useState<Promo | null>(null);

  useActionToast(state);

  const resetForm = (): void => setEditing(null);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Promo</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Promo ditukar pelanggan dengan poin loyalitas.
        </p>
      </header>

      {/* Form promo */}
      <section className="rounded-card border-border shadow-card border bg-white p-5">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          {editing ? 'Sunting Promo' : 'Promo Baru'}
        </h2>

        <form key={editing?.id ?? 'new'} action={formAction} className="space-y-4" noValidate>
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="promo-name"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Nama Promo
              </label>
              <input
                id="promo-name"
                name="name"
                type="text"
                defaultValue={editing?.name ?? ''}
                placeholder="Contoh: Voucher Upgrade Large"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['name'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['name']}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="promo-points-cost"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Biaya (poin)
              </label>
              <input
                id="promo-points-cost"
                name="pointsCost"
                type="number"
                min={1}
                defaultValue={editing?.points_cost ?? 50}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['pointsCost'] && (
                <p className="text-danger mt-1 text-xs font-medium">
                  {state.fieldErrors['pointsCost']}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="promo-stock"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Stok
              </label>
              <input
                id="promo-stock"
                name="stock"
                type="number"
                min={0}
                defaultValue={editing?.stock ?? 10}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['stock'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['stock']}</p>
              )}
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="isActive"
                  value="true"
                  defaultChecked={editing?.is_active ?? true}
                  className="accent-primary h-4 w-4"
                />
                Aktif ditawarkan
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="promo-description"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Keterangan
            </label>
            <textarea
              id="promo-description"
              name="description"
              rows={2}
              defaultValue={editing?.description ?? ''}
              placeholder="Keterangan singkat promo"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['description'] && (
              <p className="text-danger mt-1 text-xs font-medium">
                {state.fieldErrors['description']}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {pending ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Promo'}
            </button>

            {editing ? (
              <button
                type="button"
                onClick={resetForm}
                className="border-border text-foreground hover:border-primary hover:text-primary rounded-button font-button border px-4 py-2.5 text-sm font-semibold"
              >
                Batal Sunting
              </button>
            ) : null}
          </div>
        </form>
      </section>

      {/* Daftar promo */}
      <section className="space-y-3" aria-label="Daftar promo">
        {promos.length === 0 ? (
          <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
            <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <GiftIcon className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="font-header text-foreground text-lg font-semibold">Belum ada promo</h2>
            <p className="font-body text-muted mt-2 text-sm font-medium">
              Buat promo pertama lewat formulir di atas.
            </p>
          </article>
        ) : (
          <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
            <table className="w-full text-center text-sm">
              <thead className="bg-muted/10 text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Promo
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Biaya
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Stok
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Dibuat
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {promos.map((promo) => (
                  <tr key={promo.id}>
                    <td className="font-body text-foreground px-4 py-3 font-medium">
                      {promo.name}
                    </td>
                    <td className="font-body text-muted px-4 py-3">{promo.points_cost} poin</td>
                    <td className="font-body text-muted px-4 py-3">{promo.stock}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'rounded-pill px-2 py-0.5 text-xs font-semibold',
                          promo.is_active ? 'bg-success/10 text-success' : 'bg-muted/10 text-muted',
                        )}
                      >
                        {promo.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {Datetime.formatDate(promo.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={(): void => setEditing(promo)}
                        className="text-primary hover:text-primary-hover font-button inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                      >
                        <EditIcon className="h-4 w-4" aria-hidden="true" />
                        Sunting
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminPromosClient;
