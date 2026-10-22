'use client';

import { useActionState, useState, useTransition } from 'react';

import updateTableStatusAction from '@/app/(business)/_actions/updateTableStatus';
import upsertTableAction from '@/app/(business)/_actions/upsertTable';

import {
  CheckCircleIcon,
  EditIcon,
  PlusIcon,
  TableIcon,
  UsersIcon,
} from '@/components/element/Icons';
import { cn } from '@/helpers/utils';
import { toToast } from '@/helpers/toast';
import useActionToast from '@/hooks/useActionToast';
import useToast from '@/hooks/useToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { CafeTable } from '@/@types/catalog';
import type { ToastState } from '@/stores/useToastStore';

type AdminTablesClientProps = {
  /** Meja yang ditampilkan. */
  tables: CafeTable[];
};

type UpsertTableState = ActionResult<CafeTable> | null;

/** Label status meja. */
const STATUS_CONFIG = {
  available: { label: 'Tersedia', color: 'text-success', bg: 'bg-success/10' },
  reserved: { label: 'Dipesan', color: 'text-warning', bg: 'bg-warning/10' },
  occupied: { label: 'Terisi', color: 'text-danger', bg: 'bg-danger/10' },
} as const;

type TableStatusActionsProps = {
  /** Meja yang statusnya diubah. */
  table: CafeTable;
};

/**
 * Kontrol cepat status meja.
 *
 * "Tandai Terisi" dipakai saat pelanggan sudah duduk di meja, dan
 * "Tandai Selesai" dipakai setelah pelanggan pergi sehingga meja kembali
 * tersedia dan bisa dipesan lagi.
 */
const TableStatusActions = ({ table }: TableStatusActionsProps): ReactElement => {
  const [pending, startTransition] = useTransition();
  const pushToast = useToast((state: ToastState) => state.pushToast);

  /**
   * Mengubah status meja sesuai aksi admin.
   *
   * @param nextStatus - status baru meja.
   */
  const update = (nextStatus: 'occupied' | 'available'): void => {
    const formData = new FormData();

    formData.set('tableId', table.id);
    formData.set('status', nextStatus);

    startTransition((): void => {
      void (async (): Promise<void> => {
        const result = await updateTableStatusAction(null, formData);

        pushToast(toToast(result));
      })();
    });
  };

  return (
    <div className="flex gap-2">
      {table.status !== 'occupied' && (
        <button
          type="button"
          disabled={pending}
          onClick={(): void => update('occupied')}
          className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 inline-flex flex-1 items-center justify-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50"
          aria-label={`Tandai meja ${table.code} sedang dipakai pelanggan`}
        >
          <UsersIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Tandai Terisi
        </button>
      )}

      {table.status !== 'available' && (
        <button
          type="button"
          disabled={pending}
          onClick={(): void => update('available')}
          className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 inline-flex flex-1 items-center justify-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50"
          aria-label={`Tandai meja ${table.code} selesai dan bisa dipesan lagi`}
        >
          <CheckCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Tandai Selesai
        </button>
      )}
    </div>
  );
};

/**
 * Client component halaman kelola meja admin.
 */
const AdminTablesClient = ({ tables }: AdminTablesClientProps): ReactElement => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [capacity, setCapacity] = useState('2');

  const resetForm = (): void => {
    setEditingId(null);
    setCode('');
    setCapacity('2');
  };

  const [state, formAction, pending] = useActionState<UpsertTableState, FormData>(
    async (prev, formData): Promise<UpsertTableState> => {
      const result = await upsertTableAction(prev, formData);

      // Meja tersimpan: kosongkan form mode tambah.
      if (result.status === 'success') resetForm();

      return result;
    },
    null,
  );

  useActionToast(state);

  const startEdit = (table: CafeTable): void => {
    setEditingId(table.id);
    setCode(table.code);
    setCapacity(String(table.capacity));
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Meja</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Kelola kode, kapasitas, dan status meja cafe
        </p>
      </header>

      {/* Form meja */}
      <section className="rounded-card border-border shadow-card border bg-white p-5">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          {editingId ? 'Ubah Meja' : 'Tambah Meja'}
        </h2>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={editingId ?? ''} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="table-code"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Kode Meja
              </label>
              <input
                id="table-code"
                name="code"
                type="text"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Contoh: A1"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['code'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['code']}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="table-capacity"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Kapasitas (orang)
              </label>
              <input
                id="table-capacity"
                name="capacity"
                type="number"
                min={1}
                max={50}
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['capacity'] && (
                <p className="text-danger mt-1 text-xs font-medium">
                  {state.fieldErrors['capacity']}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {pending ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Meja'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={(): void => {
                  setEditingId(null);
                  setCode('');
                  setCapacity('2');
                }}
                className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 border px-4 py-2.5 text-sm font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Daftar meja */}
      {tables.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <TableIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada meja</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Tambahkan meja pertama cafe Anda.
          </p>
        </article>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => {
            const status = STATUS_CONFIG[table.status];

            return (
              <article
                key={table.id}
                className="rounded-card border-border shadow-card flex flex-col gap-3 border bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                    <TableIcon className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-header text-foreground text-base font-bold">
                        {table.code}
                      </p>
                      <span
                        className={cn(
                          'rounded-pill inline-flex items-center px-2 py-0.5 text-xs font-semibold',
                          status.bg,
                          status.color,
                        )}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="font-body text-muted mt-0.5 text-xs font-medium">
                      {table.capacity} orang
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(): void => startEdit(table)}
                    className="rounded-button border-border bg-surface text-muted hover:bg-foreground/5 hover:text-foreground flex h-9 w-9 shrink-0 items-center justify-center border transition-colors"
                    aria-label={`Ubah meja ${table.code}`}
                  >
                    <EditIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <TableStatusActions table={table} />
              </article>
            );
          })}
        </div>
      )}

      <p className="text-muted flex items-center gap-1.5 text-xs font-medium">
        <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
        Total {tables.length} meja terdaftar
      </p>
    </div>
  );
};

export default AdminTablesClient;
