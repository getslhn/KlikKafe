'use client';

import { useActionState } from 'react';

import toggleLeaderboardAction from '@/app/(business)/_actions/toggleLeaderboard';

import { StampIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { LeaderboardEntry } from '@/@types/loyalty';

type AdminLeaderboardClientProps = {
  /** Peringkat teratas pelanggan. */
  entries: LeaderboardEntry[];
  /** Apakah papan peringkat dinyalakan. */
  isVisible: boolean;
};

type ToggleState = ActionResult<boolean> | null;

/**
 * Client component halaman papan peringkat admin.
 */
const AdminLeaderboardClient = ({
  entries,
  isVisible,
}: AdminLeaderboardClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<ToggleState, FormData>(
    toggleLeaderboardAction,
    null,
  );

  useActionToast(state);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Papan Peringkat</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Papan peringkat pelanggan berdasarkan saldo poin.
        </p>
      </header>

      {/* Kendali visibilitas */}
      <section className="rounded-card border-border shadow-card flex flex-wrap items-center justify-between gap-3 border bg-white p-5">
        <div>
          <h2 className="font-header text-foreground text-base font-semibold">
            Tampilkan papan peringkat
          </h2>
          <p className="font-body text-muted mt-1 text-xs font-medium">
            Saat disembunyikan, pelanggan tidak bisa membuka halaman peringkat.
          </p>
        </div>

        <form action={formAction}>
          <input type="hidden" name="isVisible" value={isVisible ? 'false' : 'true'} />
          <button
            type="submit"
            disabled={pending}
            className={cn(
              'font-button rounded-button px-4 py-2.5 text-sm font-semibold disabled:opacity-50',
              isVisible
                ? 'bg-muted/20 text-muted hover:bg-muted/30'
                : 'bg-primary text-surface hover:bg-primary-hover',
            )}
          >
            {pending ? 'Menyimpan...' : isVisible ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </form>
      </section>

      {/* Peringkat */}
      <section className="space-y-3" aria-label="Daftar peringkat">
        {entries.length === 0 ? (
          <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
            <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <StampIcon className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="font-header text-foreground text-lg font-semibold">
              Belum ada peringkat
            </h2>
            <p className="font-body text-muted mt-2 text-sm font-medium">
              Peringkat terisi setelah pelanggan mengumpulkan poin.
            </p>
          </article>
        ) : (
          <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
            <table className="w-full text-center text-sm">
              <thead className="bg-muted/10 text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Peringkat
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Pelanggan
                  </th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold">
                    Poin
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {entries.map((entry) => (
                  <tr key={entry.user_id}>
                    <td className="font-header text-foreground px-4 py-3 font-bold">
                      {entry.rank}
                    </td>
                    <td className="font-body text-foreground px-4 py-3 font-medium">
                      {entry.name}
                    </td>
                    <td className="font-body text-muted px-4 py-3">{entry.balance}</td>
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

export default AdminLeaderboardClient;
