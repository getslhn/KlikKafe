'use client';

import { useActionState, useMemo, useState } from 'react';

import manualOrderAction from '@/app/(business)/_actions/manualOrder';

import { CheckIcon, CoffeeIcon, PlusIcon } from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/currency';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { CafeTable, Order } from '@/@types/catalog';
import type { AdminMenuItem } from '@/app/(business)/_queries/menu';

type AdminManualOrdersClientProps = {
  /** Item menu yang bisa dipilih. */
  items: AdminMenuItem[];
  /** Meja yang tersedia. */
  tables: CafeTable[];
};

type ManualOrderState = ActionResult<Order> | null;

/** Metode pembayaran yang bisa dipilih kasir. */
const PAYMENT_METHODS = [
  { value: 'manual', label: 'Bayar di Kasir' },
  { value: 'cash', label: 'Tunai' },
  { value: 'qris', label: 'QRIS' },
] as const;

/**
 * Client component halaman pesanan manual admin.
 *
 * Kasir memilih menu dan jumlah, lalu mengirim pesanan untuk pelanggan
 * walk-in. Harga diambil ulang dari database oleh server.
 */
const AdminManualOrdersClient = ({ items, tables }: AdminManualOrdersClientProps): ReactElement => {
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<'dine_in' | 'take_away'>('dine_in');
  const [tableId, setTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('manual');
  const [notes, setNotes] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const resetForm = (): void => {
    setCustomerName('');
    setTableId('');
    setNotes('');
    setQuantities({});
  };

  const [state, formAction, pending] = useActionState<ManualOrderState, FormData>(
    async (prev, formData): Promise<ManualOrderState> => {
      const result = await manualOrderAction(prev, formData);

      // Pesanan tersimpan: kosongkan form agar kasir bisa mencatat pesanan berikutnya.
      if (result.status === 'success') resetForm();

      return result;
    },
    null,
  );

  useActionToast(state);

  const availableItems = useMemo(() => items.filter((item) => item.is_available), [items]);

  const lines = useMemo(
    () =>
      Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([itemId, quantity]) => ({ itemId, quantity, options: [], notes: '' })),
    [quantities],
  );

  const total = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const item = items.find((entry) => entry.id === line.itemId);

        return sum + (item?.price ?? 0) * line.quantity;
      }, 0),
    [items, lines],
  );

  const setQuantity = (itemId: string, quantity: number): void => {
    setQuantities((previous) => ({ ...previous, [itemId]: Math.max(0, Math.min(50, quantity)) }));
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Pesanan Manual</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Catat pesanan untuk pelanggan yang datang langsung ke cafe
        </p>
      </header>

      <form action={formAction} className="space-y-6" noValidate>
        <input type="hidden" name="lines" value={JSON.stringify(lines)} />
        <input type="hidden" name="orderType" value={orderType} />
        <input type="hidden" name="tableId" value={orderType === 'dine_in' ? tableId : ''} />
        <input type="hidden" name="paymentMethod" value={paymentMethod} />

        {/* Data pelanggan */}
        <section className="rounded-card border-border shadow-card border bg-white p-5">
          <h2 className="font-header text-foreground mb-4 text-lg font-semibold">Data Pesanan</h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="customer-name"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Nama Pelanggan
              </label>
              <input
                id="customer-name"
                name="customerName"
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Contoh: Rina"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['customerName'] && (
                <p className="text-danger mt-1 text-xs font-medium">
                  {state.fieldErrors['customerName']}
                </p>
              )}
            </div>

            <div>
              <span className="font-body text-foreground mb-2 block text-sm font-medium">
                Tipe Pesanan
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'dine_in', label: 'Makan di Sini' },
                  { value: 'take_away', label: 'Bawa Pulang' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={(): void =>
                      setOrderType(option.value === 'dine_in' ? 'dine_in' : 'take_away')
                    }
                    aria-pressed={orderType === option.value}
                    className={cn(
                      'rounded-button px-4 py-2.5 text-sm font-semibold transition-colors',
                      orderType === option.value
                        ? 'bg-primary text-surface hover:bg-primary-hover'
                        : 'border-border bg-surface text-muted hover:text-foreground border',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {orderType === 'dine_in' && (
              <div>
                <span className="font-body text-foreground mb-2 block text-sm font-medium">
                  Meja
                </span>
                <div className="flex flex-wrap gap-2">
                  {tables.map((table) => (
                    <button
                      key={table.id}
                      type="button"
                      onClick={(): void => setTableId(table.id)}
                      aria-pressed={tableId === table.id}
                      className={cn(
                        'rounded-button border px-4 py-2 text-sm font-semibold transition-colors',
                        tableId === table.id
                          ? 'bg-primary border-primary text-surface'
                          : 'border-border bg-surface text-muted hover:text-foreground',
                      )}
                    >
                      {table.code}
                      <span className="ml-1 text-xs font-medium">({table.capacity} org)</span>
                    </button>
                  ))}
                </div>
                {state?.fieldErrors?.['tableId'] && (
                  <p className="text-danger mt-1 text-xs font-medium">
                    {state.fieldErrors['tableId']}
                  </p>
                )}
              </div>
            )}

            <div>
              <span className="font-body text-foreground mb-2 block text-sm font-medium">
                Metode Pembayaran
              </span>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={(): void => setPaymentMethod(method.value)}
                    aria-pressed={paymentMethod === method.value}
                    className={cn(
                      'rounded-button border px-4 py-2 text-sm font-semibold transition-colors',
                      paymentMethod === method.value
                        ? 'bg-primary border-primary text-surface'
                        : 'border-border bg-surface text-muted hover:text-foreground',
                    )}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="manual-notes"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Catatan
              </label>
              <textarea
                id="manual-notes"
                name="notes"
                rows={2}
                maxLength={200}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Contoh: pelanggan kedua"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Pilih menu */}
        <section className="rounded-card border-border shadow-card border bg-white p-5">
          <h2 className="font-header text-foreground mb-4 text-lg font-semibold">Pilih Menu</h2>

          {availableItems.length === 0 ? (
            <p className="font-body text-muted text-sm font-medium">
              Belum ada menu tersedia. Tambahkan menu dulu di halaman Kelola Menu.
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {availableItems.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-foreground truncate text-sm font-semibold">
                      {item.name}
                    </p>
                    <p className="font-body text-muted text-xs font-medium">
                      {item.category_name} • {formatRupiah(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(): void => setQuantity(item.id, (quantities[item.id] ?? 0) - 1)}
                      className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-8 w-8 items-center justify-center border text-sm font-bold"
                      aria-label={`Kurangi jumlah ${item.name}`}
                    >
                      <span aria-hidden="true">−</span>
                    </button>
                    <span className="font-header text-foreground w-6 text-center text-sm font-bold">
                      {quantities[item.id] ?? 0}
                    </span>
                    <button
                      type="button"
                      onClick={(): void => setQuantity(item.id, (quantities[item.id] ?? 0) + 1)}
                      className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-8 w-8 items-center justify-center border"
                      aria-label={`Tambah jumlah ${item.name}`}
                    >
                      <PlusIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {state?.fieldErrors?.['lines'] && (
            <p className="text-danger mt-2 text-xs font-medium">{state.fieldErrors['lines']}</p>
          )}
        </section>

        {/* Ringkasan */}
        <section className="rounded-card border-border shadow-card border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-body text-muted text-sm font-medium">
              Total ({lines.length} item)
            </span>
            <span className="font-header text-foreground text-xl font-bold">
              {formatRupiah(total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button mt-4 flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50"
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            {pending ? 'Menyimpan...' : 'Simpan Pesanan'}
          </button>
        </section>
      </form>

      {state?.status === 'success' && (
        <article className="rounded-card border-success/30 bg-success/10 flex items-center gap-3 p-4">
          <CoffeeIcon className="text-success h-5 w-5" aria-hidden="true" />
          <p className="font-body text-foreground text-sm font-medium">
            Pesanan {state.data?.order_number} tersimpan dan sudah masuk ke daftar pesanan.
          </p>
        </article>
      )}
    </div>
  );
};

export default AdminManualOrdersClient;
