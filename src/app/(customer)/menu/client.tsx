'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import { AlertCircleIcon, CoffeeIcon, SearchIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';
import useCartStore from '@/stores/useCartStore';

import type { ReactElement } from 'react';
import type { MenuCategory, MenuItem } from '@/@types/catalog';

type MenuClientProps = {
  /** Kategori menu yang tersedia. */
  categories: MenuCategory[];
  /** Seluruh item menu beserta opsinya. */
  items: MenuItem[];
};

/**
 * Client component halaman menu pelanggan.
 *
 * Data menu diambil di Server Component; pencarian dan filter kategori
 * cukup dilakukan di sisi klien.
 */
const MenuClient = ({ categories, items }: MenuClientProps): ReactElement => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const lines = useCartStore((state) => state.lines);

  const cartCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  const groupedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      const category = categories.find((entry) => entry.id === item.category_id);
      const matchesCategory = activeCategory === 'all' || category?.slug === activeCategory;
      const matchesSearch =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    return filtered.reduce<Record<string, MenuItem[]>>((accumulator, item) => {
      const category = categories.find((entry) => entry.id === item.category_id);
      const categoryName = category?.name ?? 'Lainnya';

      const list = accumulator[categoryName] ?? [];

      list.push(item);
      accumulator[categoryName] = list;

      return accumulator;
    }, {});
  }, [activeCategory, categories, items, searchQuery]);

  const hasItems = Object.keys(groupedItems).length > 0;

  return (
    <div className="space-y-6 px-4 pb-24">
      {/* Header */}
      <header className="pt-6">
        <h1 className="font-header text-foreground text-2xl font-bold">Menu</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">Pilih menu favoritmu</p>
      </header>

      {/* Search */}
      <div className="relative">
        <SearchIcon
          className="text-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Cari menu..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
          aria-label="Cari menu"
        />
      </div>

      {/* Category Tabs */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2"
        role="tablist"
        aria-label="Kategori menu"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          className={cn(
            'rounded-pill px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
            activeCategory === 'all'
              ? 'bg-primary text-surface hover:bg-primary-hover'
              : 'bg-surface text-muted hover:bg-foreground/5 hover:text-foreground',
          )}
        >
          Semua
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === category.slug}
            onClick={() => setActiveCategory(category.slug)}
            className={cn(
              'rounded-pill px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
              activeCategory === category.slug
                ? 'bg-primary text-surface hover:bg-primary-hover'
                : 'bg-surface text-muted hover:bg-foreground/5 hover:text-foreground',
            )}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Menu Items */}
      {!hasItems ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <CoffeeIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">
            {searchQuery ? 'Menu tidak ditemukan' : 'Belum ada menu tersedia'}
          </h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            {searchQuery
              ? `Tidak ada menu yang cocok dengan "${searchQuery}". Coba kata kunci lain.`
              : 'Menu akan segera hadir. Silakan cek kembali nanti.'}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
            >
              Hapus Filter
            </button>
          )}
        </article>
      ) : (
        <div className="space-y-6" role="list" aria-label="Daftar menu">
          {Object.entries(groupedItems).map(([categoryName, categoryItems]) => (
            <section key={categoryName} aria-labelledby={`cat-${categoryName}`}>
              <h2
                id={`cat-${categoryName}`}
                className="font-header text-foreground mb-3 text-lg font-semibold"
              >
                {categoryName}
              </h2>
              <div className="space-y-3" role="list">
                {categoryItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/menu/${item.id}`}
                    className={cn(
                      'rounded-card shadow-card hover:bg-foreground/5 flex gap-4 border bg-white p-4 transition-colors',
                      !item.is_available && 'border-border opacity-50',
                    )}
                    role="listitem"
                    aria-label={`Lihat detail ${item.name}`}
                  >
                    <div className="rounded-button bg-primary/10 flex h-20 w-20 shrink-0 items-center justify-center">
                      <CoffeeIcon className="text-primary h-10 w-10" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-header text-foreground truncate text-base font-semibold">
                          {item.name}
                        </h3>
                        <span className="font-header text-primary shrink-0 text-base font-bold">
                          Rp {item.price.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <p className="font-body text-muted mt-1 line-clamp-2 text-sm font-medium">
                        {item.description}
                      </p>
                      {item.options && item.options.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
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
                      {!item.is_available && (
                        <span className="rounded-pill bg-danger/10 text-danger mt-2 inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold">
                          <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
                          Habis
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Floating Cart */}
      {cartCount > 0 && (
        <Link
          href="/cart"
          className="bg-accent text-surface hover:bg-accent-hover shadow-card rounded-pill fixed right-4 bottom-24 z-20 flex items-center gap-3 px-5 py-3"
          aria-label={`Buka keranjang, ${cartCount} item`}
        >
          <span className="rounded-pill bg-surface/20 px-2 py-0.5 text-sm font-bold">
            {cartCount}
          </span>
          <span className="font-button text-sm font-semibold">
            Rp {cartTotal.toLocaleString('id-ID')}
          </span>
        </Link>
      )}
    </div>
  );
};

export default MenuClient;
