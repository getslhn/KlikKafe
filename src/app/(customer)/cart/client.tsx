'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import checkoutAction from '@/app/(customer)/_actions/checkout';

import { CartIcon, CheckIcon, CoffeeIcon, TrashIcon } from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/currency';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import useCartStore, { optionsKey } from '@/stores/useCartStore';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { CafeTable, Order } from '@/@types/catalog';

type CartClientProps = {
  /** Daftar meja yang bisa dipilih untuk makan di sini. */
  tables: CafeTable[];
};

type CheckoutState = ActionResult<Order> | null;

/** Metode pembayaran yang tersedia (semuanya dicatat manual oleh kasir). */
const PAYMENT_METHODS = [
  { value: 'manual', label: 'Bayar di Kasir' },
  { value: 'cash', label: 'Tunai' },
  { value: 'qris', label: 'QRIS' },
] as const;

/**
 * Client component halaman keranjang dan checkout.
 *
 * Keranjang disimpan di Zustand; harga final selalu dihitung ulang di
 * server saat pesanan dibuat.
 */
const CartClient = ({ tables }: CartClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    checkoutAction,
    null,
  );

  const [orderType, setOrderType] = useState<'dine_in' | 'take_away'>('dine_in');
  const [tableId, setTableId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('manual');
  const [notes, setNotes] = useState('');

  const router = useRouter();

  const lines = useCartStore((state) => state.lines);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  useActionToast(state);

  const total = useMemo(
    () => lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    [lines],
  );

  const cartCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  // Pesanan berhasil dibuat: kosongkan keranjang lalu arahkan ke riwayat.
  useEffect((): void => {
    if (state?.status !== 'success') return;

    clearCart();
    router.push('/orders');
  }, [state, clearCart, router]);

  if (lines.length === 0) {
    return (
      <div className="space-y-6 px-4 pt-6 pb-24">
        <header>
          <h1 className="font-header text-foreground text-2xl font-bold">Keranjang</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            Belum ada menu di keranjang
          </p>
        </header>

        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <CartIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Keranjang Kosong</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pilih menu favoritmu dulu, ya.
          </p>
          <Link
            href="/menu"
            className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <CoffeeIcon className="h-4 w-4" aria-hidden="true" />
            Lihat Menu
          </Link>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-6 pb-32">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Keranjang</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          {cartCount} item siap dipesan
        </p>
      </header>

      {/* Baris keranjang */}
      <ul className="space-y-3">
        {lines.map((line) => {
          const key = optionsKey(line.itemId, line.options);

          return (
            <li key={key} className="rounded-card shadow-card border bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="font-header text-foreground truncate text-base font-semibold">
                    {line.name}
                  </h2>

                  {line.options.length > 0 && (
                    <p className="font-body text-muted mt-1 text-xs font-medium">
                      {line.options.map((option) => `${option.name}: ${option.value}`).join(' • ')}
                    </p>
                  )}

                  {line.notes && (
                    <p className="font-body text-muted mt-1 text-xs font-medium italic">
                      Catatan: {line.notes}
                    </p>
                  )}

                  <p className="font-header text-primary mt-2 text-sm font-bold">
                    {formatRupiah(line.price * line.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(): void => removeItem(key)}
                  className="text-danger hover:bg-danger/10 rounded-button flex h-8 w-8 items-center justify-center transition-colors"
                  aria-label={`Hapus ${line.name} dari keranjang`}
                >
                  <TrashIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="font-body text-muted text-xs font-medium">
                  {formatRupiah(line.price)} / item
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(): void => setQuantity(key, line.quantity - 1)}
                    className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-8 w-8 items-center justify-center border text-sm font-bold transition-colors"
                    aria-label={`Kurangi jumlah ${line.name}`}
                  >
                    <span aria-hidden="true">−</span>
                  </button>
                  <span className="font-header text-foreground w-5 text-center text-sm font-bold">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={(): void => setQuantity(key, line.quantity + 1)}
                    className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-8 w-8 items-center justify-center border text-sm font-bold transition-colors"
                    aria-label={`Tambah jumlah ${line.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="lines" value={JSON.stringify(lines)} />
        <input type="hidden" name="orderType" value={orderType} />
        <input type="hidden" name="tableId" value={orderType === 'dine_in' ? tableId : ''} />
        <input type="hidden" name="paymentMethod" value={paymentMethod} />

        {/* Tipe pesanan */}
        <section aria-label="Tipe pesanan">
          <h2 className="font-header text-foreground mb-2 text-sm font-semibold">Tipe Pesanan</h2>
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
                  'rounded-button px-4 py-3 text-sm font-semibold transition-colors',
                  orderType === option.value
                    ? 'bg-primary text-surface hover:bg-primary-hover'
                    : 'border-border bg-surface text-muted hover:text-foreground border',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {/* Meja */}
        {orderType === 'dine_in' && (
          <section aria-label="Pilih meja">
            <h2 className="font-header text-foreground mb-2 text-sm font-semibold">Pilih Meja</h2>
            <div className="flex flex-wrap gap-2">
              {tables.map((table) => {
                const isSelected = tableId === table.id;
                const isDisabled = table.status !== 'available';

                return (
                  <button
                    key={table.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={(): void => setTableId(table.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'rounded-button border px-4 py-2 text-sm font-semibold transition-colors',
                      isSelected
                        ? 'bg-primary border-primary text-surface'
                        : 'border-border bg-surface text-muted hover:text-foreground',
                      isDisabled && 'cursor-not-allowed opacity-40',
                    )}
                  >
                    {table.code}
                    <span className="ml-1 text-xs font-medium">({table.capacity} org)</span>
                  </button>
                );
              })}
            </div>
            {state?.fieldErrors?.['tableId'] && (
              <p className="text-danger mt-2 text-xs font-medium">{state.fieldErrors['tableId']}</p>
            )}
          </section>
        )}

        {/* Metode pembayaran */}
        <section aria-label="Metode pembayaran">
          <h2 className="font-header text-foreground mb-2 text-sm font-semibold">
            Metode Pembayaran
          </h2>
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
          <p className="font-body text-muted mt-2 text-xs font-medium">
            Pembayaran dicatat manual oleh kasir saat pesanan diterima.
          </p>
        </section>

        {/* Catatan */}
        <section aria-label="Catatan pesanan">
          <label
            htmlFor="order-notes"
            className="font-header text-foreground mb-2 block text-sm font-semibold"
          >
            Catatan Pesanan
          </label>
          <textarea
            id="order-notes"
            name="notes"
            rows={3}
            maxLength={200}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Contoh: tolong cepat ya"
            className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
          />
        </section>

        {state?.fieldErrors?.['lines'] && (
          <p className="text-danger text-xs font-medium">{state.fieldErrors['lines']}</p>
        )}

        {/* Ringkasan & aksi */}
        <div className="rounded-card shadow-card border bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-muted text-sm font-medium">Total</span>
            <span className="font-header text-foreground text-xl font-bold">
              {formatRupiah(total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button mt-4 flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold transition-opacity disabled:opacity-50"
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            {pending ? 'Memproses...' : 'Pesan Sekarang'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CartClient;
