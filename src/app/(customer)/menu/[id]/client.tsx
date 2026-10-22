'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CartIcon,
  CheckIcon,
  CoffeeIcon,
  PlusIcon,
} from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/currency';
import { cn } from '@/helpers/utils';
import useToast from '@/hooks/useToast';
import useCartStore from '@/stores/useCartStore';

import type { ReactElement } from 'react';
import type { MenuItem, SelectedOption } from '@/@types/catalog';
import type { ToastState } from '@/stores/useToastStore';

type MenuDetailClientProps = {
  /** Item menu yang ditampilkan lengkap dengan opsinya. */
  item: MenuItem;
};

/**
 * Client component halaman detail item menu.
 *
 * Pengguna memilih opsi (ukuran, es/panas), menulis catatan, mengatur
 * jumlah, lalu menambahkan item ke keranjang.
 */
const MenuDetailClient = ({ item }: MenuDetailClientProps): ReactElement => {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((state) => state.addItem);
  const lines = useCartStore((state) => state.lines);
  const pushToast = useToast((state: ToastState) => state.pushToast);

  const options = useMemo(() => item.options ?? [], [item.options]);

  const selectedOptions = useMemo<SelectedOption[]>(
    () =>
      options.map((option) => ({
        name: option.name,
        value: selected[option.name] ?? option.values[0] ?? '',
      })),
    [options, selected],
  );

  const cartCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  const handleAddToCart = (): void => {
    if (!item.is_available) {
      pushToast({
        type: 'error',
        title: 'Menu Habis',
        description: `${item.name} sedang tidak tersedia.`,
      });

      return;
    }

    addItem({
      itemId: item.id,
      name: item.name,
      price: item.price,
      quantity,
      options: selectedOptions.filter((option) => option.value.length > 0),
      notes: notes.trim(),
    });

    pushToast({
      type: 'success',
      title: 'Masuk Keranjang',
      description: `${item.name} ditambahkan ke keranjang.`,
    });
  };

  return (
    <div className="px-4 pb-32">
      {/* Header */}
      <header className="flex items-center gap-3 pt-6 pb-4">
        <Link
          href="/menu"
          className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
          aria-label="Kembali ke daftar menu"
        >
          <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
        </Link>
        <h1 className="font-header text-foreground text-xl font-bold">Detail Menu</h1>
      </header>

      {/* Foto & judul */}
      <article className="rounded-card shadow-card border bg-white p-5">
        <div className="rounded-button bg-primary/10 mb-4 flex h-40 w-full items-center justify-center">
          <CoffeeIcon className="text-primary h-16 w-16" aria-hidden="true" />
        </div>

        <div className="flex items-start justify-between gap-3">
          <h2 className="font-header text-foreground text-xl font-bold">{item.name}</h2>
          <span className="font-header text-primary shrink-0 text-lg font-bold">
            {formatRupiah(item.price)}
          </span>
        </div>

        <p className="font-body text-muted mt-2 text-sm font-medium">{item.description}</p>

        {!item.is_available && (
          <span className="rounded-pill bg-danger/10 text-danger mt-3 inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold">
            <AlertCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Habis
          </span>
        )}
      </article>

      {/* Opsi */}
      {options.length > 0 && (
        <section className="mt-5 space-y-4" aria-label="Pilih opsi">
          {options.map((option) => {
            const current = selected[option.name] ?? option.values[0] ?? '';

            return (
              <div key={option.id}>
                <h3 className="font-header text-foreground mb-2 text-sm font-semibold">
                  {option.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={(): void =>
                        setSelected((previous) => ({ ...previous, [option.name]: value }))
                      }
                      aria-pressed={current === value}
                      className={cn(
                        'rounded-pill px-4 py-2 text-sm font-semibold transition-colors',
                        current === value
                          ? 'bg-primary text-surface hover:bg-primary-hover'
                          : 'border-border bg-surface text-muted hover:text-foreground border',
                      )}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Catatan */}
      <section className="mt-5">
        <label
          htmlFor="item-notes"
          className="font-header text-foreground mb-2 block text-sm font-semibold"
        >
          Catatan untuk dapur
        </label>
        <textarea
          id="item-notes"
          rows={3}
          maxLength={200}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Contoh: kurangi gula, es sedikit"
          className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
        />
        <p className="text-muted mt-1 text-right text-xs font-medium">{notes.length}/200</p>
      </section>

      {/* Jumlah */}
      <section className="mt-5 flex items-center justify-between" aria-label="Jumlah pesanan">
        <h3 className="font-header text-foreground text-sm font-semibold">Jumlah</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(): void => setQuantity((value) => Math.max(1, value - 1))}
            className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
            aria-label="Kurangi jumlah"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              −
            </span>
          </button>
          <span className="font-header text-foreground w-6 text-center text-base font-bold">
            {quantity}
          </span>
          <button
            type="button"
            onClick={(): void => setQuantity((value) => Math.min(50, value + 1))}
            className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
            aria-label="Tambah jumlah"
          >
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Aksi */}
      <div className="fixed inset-x-0 bottom-20 z-30 px-4">
        <div className="mx-auto flex max-w-md items-center gap-3">
          {cartCount > 0 && (
            <Link
              href="/cart"
              className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-12 items-center gap-2 border px-4 text-sm font-semibold"
              aria-label={`Buka keranjang, ${cartCount} item`}
            >
              <CartIcon className="h-5 w-5" aria-hidden="true" />
              <span>{cartCount}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!item.is_available}
            className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button flex h-12 flex-1 items-center justify-center gap-2 text-sm font-semibold transition-opacity disabled:opacity-50"
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            Tambah ke Keranjang
            {cartCount > 0 && <span className="font-header">{formatRupiah(cartTotal)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuDetailClient;
