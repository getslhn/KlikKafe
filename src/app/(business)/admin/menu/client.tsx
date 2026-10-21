'use client';

import { useActionState, useState, useTransition } from 'react';

import toggleItemAvailabilityAction from '@/app/(business)/_actions/toggleItemAvailability';
import upsertMenuItemAction from '@/app/(business)/_actions/upsertMenuItem';

import { CheckIcon, CoffeeIcon, EditIcon, PlusIcon, TrashIcon } from '@/components/element/Icons';
import { formatRupiah } from '@/helpers/format';
import { cn } from '@/helpers/utils';
import { toToast } from '@/helpers/toast';
import useActionToast from '@/hooks/useActionToast';
import useToast from '@/hooks/useToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { MenuCategory } from '@/@types/catalog';
import type { AdminMenuItem } from '@/app/(business)/_queries/menu';
import type { ToastState } from '@/stores/useToastStore';

type AdminMenuClientProps = {
  /** Item menu yang dikelola. */
  items: AdminMenuItem[];
  /** Kategori menu yang tersedia. */
  categories: MenuCategory[];
};

type UpsertMenuState = ActionResult<AdminMenuItem> | null;

/** Opsi item dalam bentuk yang mudah diedit di form. */
type OptionDraft = {
  /** Nama opsi, mis. `Ukuran`. */
  name: string;
  /** Nilai opsi dipisahkan koma, mis. `Small, Large`. */
  values: string;
};

/**
 * Client component halaman kelola menu admin.
 */
const AdminMenuClient = ({ items, categories }: AdminMenuClientProps): ReactElement => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [options, setOptions] = useState<OptionDraft[]>([]);

  const resetForm = (): void => {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setIsAvailable(true);
    setOptions([]);
  };

  const [state, formAction, pending] = useActionState<UpsertMenuState, FormData>(
    async (prev, formData): Promise<UpsertMenuState> => {
      const result = await upsertMenuItemAction(prev, formData);

      // Item tersimpan: kosongkan form mode tambah.
      if (result.status === 'success') resetForm();

      return result;
    },
    null,
  );

  useActionToast(state);

  const startEdit = (item: AdminMenuItem): void => {
    setEditingId(item.id);
    setCategoryId(item.category_id);
    setName(item.name);
    setDescription(item.description);
    setPrice(String(item.price));
    setIsAvailable(item.is_available);
    setOptions(
      (item.options ?? []).map((option) => ({
        name: option.name,
        values: option.values.join(', '),
      })),
    );
  };

  const payloadOptions = options
    .map((option) => ({
      name: option.name.trim(),
      values: option.values
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    }))
    .filter((option) => option.name.length > 0 && option.values.length > 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Kelola Menu</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Tambah, ubah, dan tandai menu yang habis
        </p>
      </header>

      {/* Form item */}
      <section className="rounded-card border-border shadow-card border bg-white p-5">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          {editingId ? 'Ubah Menu' : 'Tambah Menu'}
        </h2>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={editingId ?? ''} />
          <input type="hidden" name="options" value={JSON.stringify(payloadOptions)} />
          <input type="hidden" name="isAvailable" value={String(isAvailable)} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="menu-category"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Kategori
              </label>
              <select
                id="menu-category"
                name="categoryId"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.['categoryId'] && (
                <p className="text-danger mt-1 text-xs font-medium">
                  {state.fieldErrors['categoryId']}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="menu-price"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Harga (Rp)
              </label>
              <input
                id="menu-price"
                name="price"
                type="number"
                min={0}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="25000"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['price'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['price']}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-name"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Nama Menu
            </label>
            <input
              id="menu-name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Cappuccino"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['name'] && (
              <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['name']}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="menu-description"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Deskripsi
            </label>
            <textarea
              id="menu-description"
              name="description"
              rows={2}
              maxLength={300}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Contoh: Espresso, susu steamed, dan busa lembut"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['description'] && (
              <p className="text-danger mt-1 text-xs font-medium">
                {state.fieldErrors['description']}
              </p>
            )}
          </div>

          {/* Opsi */}
          <fieldset className="border-border rounded-card border p-4">
            <legend className="font-body text-foreground px-2 text-sm font-medium">
              Opsi Item
            </legend>

            {options.length === 0 && (
              <p className="font-body text-muted text-xs font-medium">
                Belum ada opsi. Tambahkan bila menu punya pilihan ukuran atau suhu.
              </p>
            )}

            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <input
                    type="text"
                    value={option.name}
                    onChange={(event): void =>
                      setOptions((previous) =>
                        previous.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, name: event.target.value } : entry,
                        ),
                      )
                    }
                    placeholder="Nama opsi"
                    aria-label="Nama opsi"
                    className="rounded-input border-border bg-surface text-foreground placeholder:text-muted w-full border p-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={option.values}
                    onChange={(event): void =>
                      setOptions((previous) =>
                        previous.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, values: event.target.value } : entry,
                        ),
                      )
                    }
                    placeholder="Nilai dipisah koma, contoh: Small, Large"
                    aria-label="Nilai opsi"
                    className="rounded-input border-border bg-surface text-foreground placeholder:text-muted w-full border p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={(): void =>
                      setOptions((previous) =>
                        previous.filter((_, entryIndex) => entryIndex !== index),
                      )
                    }
                    className="rounded-button border-danger/30 text-danger hover:bg-danger/10 flex h-10 w-10 items-center justify-center border"
                    aria-label="Hapus opsi"
                  >
                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={(): void =>
                setOptions((previous) => [...previous, { name: '', values: '' }])
              }
              className="text-primary font-button mt-3 inline-flex items-center gap-1 text-xs font-semibold"
            >
              <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah opsi
            </button>
          </fieldset>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(event): void => setIsAvailable(event.target.checked)}
              className="accent-primary h-4 w-4"
            />
            <span className="font-body text-foreground">Tampilkan menu ini (tersedia)</span>
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-accent text-surface rounded-button font-button inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              <CheckIcon className="h-4 w-4" aria-hidden="true" />
              {pending ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-button border-border bg-surface text-foreground font-button hover:bg-foreground/5 border px-4 py-2.5 text-sm font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Daftar menu */}
      {items.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <CoffeeIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada menu</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Tambahkan menu pertama cafe Anda.
          </p>
        </article>
      ) : (
        <div className="space-y-6">
          {categories.map((category) => {
            const categoryItems = items.filter((item) => item.category_id === category.id);

            if (categoryItems.length === 0) return null;

            return (
              <section key={category.id} aria-labelledby={`admin-cat-${category.id}`}>
                <h2
                  id={`admin-cat-${category.id}`}
                  className="font-header text-foreground mb-3 text-lg font-semibold"
                >
                  {category.name}
                </h2>

                <div className="space-y-3">
                  {categoryItems.map((item) => (
                    <MenuRow key={item.id} item={item} onEdit={startEdit} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

type MenuRowProps = {
  /** Item menu yang ditampilkan. */
  item: AdminMenuItem;
  /** Pemicu mode ubah item. */
  onEdit: (item: AdminMenuItem) => void;
};

/**
 * Baris satu item menu dengan tombol ubah dan tandai habis.
 */
const MenuRow = ({ item, onEdit }: MenuRowProps): ReactElement => {
  const [pending, startTransition] = useTransition();
  const pushToast = useToast((state: ToastState) => state.pushToast);

  const toggleAvailability = (): void => {
    const formData = new FormData();

    formData.set('itemId', item.id);
    formData.set('isAvailable', String(!item.is_available));

    startTransition((): void => {
      void (async (): Promise<void> => {
        const result = await toggleItemAvailabilityAction(null, formData);

        pushToast(toToast(result));
      })();
    });
  };

  return (
    <article className="rounded-card border-border shadow-card flex items-center gap-3 border bg-white p-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-header text-foreground truncate text-sm font-semibold">{item.name}</p>
          <span
            className={cn(
              'rounded-pill px-2 py-0.5 text-xs font-semibold',
              item.is_available ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger',
            )}
          >
            {item.is_available ? 'Tersedia' : 'Habis'}
          </span>
        </div>

        <p className="font-body text-muted mt-0.5 text-xs font-medium">
          {formatRupiah(item.price)}
          {item.description ? ` • ${item.description}` : ''}
        </p>

        {item.options && item.options.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {item.options.map((option) => (
              <span
                key={option.id}
                className="rounded-pill bg-muted/10 text-muted px-2 py-0.5 text-xs font-medium"
              >
                {option.name}: {option.values.join(', ')}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={toggleAvailability}
          className="rounded-button border-border bg-surface text-muted hover:bg-foreground/5 hover:text-foreground border px-3 py-2 text-xs font-semibold disabled:opacity-50"
        >
          {item.is_available ? 'Tandai Habis' : 'Stok Kembali'}
        </button>

        <button
          type="button"
          onClick={(): void => onEdit(item)}
          className="rounded-button border-border bg-surface text-muted hover:bg-foreground/5 hover:text-foreground flex h-9 w-9 items-center justify-center border"
          aria-label={`Ubah ${item.name}`}
        >
          <EditIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

export default AdminMenuClient;
