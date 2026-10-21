'use client';

import { useState, useEffect } from 'react';

import { CoffeeIcon, SearchIcon, AlertCircleIcon } from '@/components/element/Icons';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

type Category = {
  id: string;
  name: string;
  slug: string;
};

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category_id: string;
  is_available: boolean;
  options?: Array<{ name: string; values: string[] }>;
};

const mockCategories: Category[] = [
  { id: '1', name: 'Kopi', slug: 'coffee' },
  { id: '2', name: 'Non-Kopi', slug: 'non-coffee' },
  { id: '3', name: 'Makanan', slug: 'food' },
];

const mockItems: MenuItem[] = [
  {
    id: '1',
    name: 'Espresso',
    description: 'Kopi hitam pekat dengan crema kental',
    price: 18000,
    category_id: '1',
    is_available: true,
    options: [{ name: 'Ukuran', values: ['Single', 'Double'] }],
  },
  {
    id: '2',
    name: 'Cappuccino',
    description: 'Espresso dengan susu steamed dan foam',
    price: 25000,
    category_id: '1',
    is_available: true,
    options: [{ name: 'Ukuran', values: ['Regular', 'Large'] }],
  },
  {
    id: '3',
    name: 'Latte',
    description: 'Espresso dengan susu steamed',
    price: 25000,
    category_id: '1',
    is_available: true,
    options: [{ name: 'Ukuran', values: ['Regular', 'Large'] }],
  },
  {
    id: '4',
    name: 'Matcha Latte',
    description: 'Matcha premium dengan susu pilihan',
    price: 28000,
    category_id: '2',
    is_available: true,
    options: [{ name: 'Ukuran', values: ['Regular', 'Large'] }],
  },
  {
    id: '5',
    name: 'Chocolate',
    description: 'Cokelat belgian dengan susu',
    price: 26000,
    category_id: '2',
    is_available: false,
    options: [{ name: 'Ukuran', values: ['Regular', 'Large'] }],
  },
  {
    id: '6',
    name: 'Croissant',
    description: 'Croissant mentega segar panggang hari ini',
    price: 22000,
    category_id: '3',
    is_available: true,
  },
  {
    id: '7',
    name: 'Nasi Goreng',
    description: 'Nasi goreng spesial dengan telur dan ayam',
    price: 35000,
    category_id: '3',
    is_available: true,
  },
];

const MenuClient = (): ReactElement => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loadState, setLoadState] = useState<{ key: string | null; error: string | null }>({
    key: null,
    error: null,
  });

  // Kunci permintaan: saat kategori/pencarian berubah, data dimuat ulang.
  const requestKey = `${activeCategory}:${searchQuery}`;

  // Loading diturunkan dari state (bukan setState di dalam effect).
  const isLoading = loadState.key !== requestKey;
  const error = loadState.error;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadState({ key: requestKey, error: null });
    }, 800);

    return () => clearTimeout(timer);
  }, [requestKey]);

  const filteredItems = mockItems.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category_id === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const groupedItems = filteredItems.reduce(
    (acc, item) => {
      const category = mockCategories.find((c) => c.id === item.category_id);
      const categoryName = category?.name ?? 'Lainnya';
      if (!acc[categoryName]) acc[categoryName] = [];
      acc[categoryName].push(item);
      return acc;
    },
    {} as Record<string, MenuItem[]>,
  );

  if (isLoading) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="pt-6">
          <h1 className="font-header text-foreground text-2xl font-bold">Menu</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">Pilih menu favoritmu</p>
        </header>
        <div className="space-y-4" aria-busy="true" aria-label="Memuat menu">
          {Array.from({ length: 4 }).map((_, i) => (
            <article
              key={i}
              className="rounded-card border-border shadow-card animate-pulse border bg-white p-4"
            >
              <div className="flex gap-4">
                <div className="rounded-button bg-muted/50 h-20 w-20 shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="bg-muted/50 h-5 w-3/4 rounded" />
                  <div className="bg-muted/50 h-4 w-1/2 rounded" />
                  <div className="bg-muted/50 h-4 w-1/3 rounded" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="pt-6">
          <h1 className="font-header text-foreground text-2xl font-bold">Menu</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">Pilih menu favoritmu</p>
        </header>
        <article className="rounded-card border-danger shadow-card border bg-white p-6 text-center">
          <div className="bg-danger/10 text-danger mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full">
            <AlertCircleIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Gagal Memuat Menu</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary text-surface rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            Coba Lagi
          </button>
        </article>
      </div>
    );
  }

  const hasItems = Object.keys(groupedItems).length > 0;

  if (!hasItems) {
    return (
      <div className="space-y-6 px-4 pb-24">
        <header className="pt-6">
          <h1 className="font-header text-foreground text-2xl font-bold">Menu</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">Pilih menu favoritmu</p>
        </header>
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
              onClick={() => setSearchQuery('')}
              className="bg-primary text-surface rounded-button font-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
            >
              Hapus Filter
            </button>
          )}
        </article>
      </div>
    );
  }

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
          onChange={(e) => setSearchQuery(e.target.value)}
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
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          className={cn(
            'rounded-pill px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
            activeCategory === 'all'
              ? 'bg-primary text-surface'
              : 'bg-surface text-muted hover:bg-foreground/5 hover:text-foreground',
          )}
        >
          Semua
        </button>
        {mockCategories.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'rounded-pill px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
              activeCategory === cat.id
                ? 'bg-primary text-surface'
                : 'bg-surface text-muted hover:bg-foreground/5 hover:text-foreground',
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu Items */}
      <div className="space-y-6" role="list" aria-label="Daftar menu">
        {Object.entries(groupedItems).map(([categoryName, items]) => (
          <section key={categoryName} aria-labelledby={`cat-${categoryName}`}>
            <h2
              id={`cat-${categoryName}`}
              className="font-header text-foreground mb-3 text-lg font-semibold"
            >
              {categoryName}
            </h2>
            <div className="space-y-3" role="list">
              {items.map((item) => (
                <article
                  key={item.id}
                  className={cn(
                    'rounded-card shadow-card relative flex gap-4 border bg-white p-4',
                    !item.is_available && 'border-border opacity-50',
                  )}
                  role="listitem"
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
                        {item.options.map((opt, idx) => (
                          <span
                            key={idx}
                            className="rounded-pill bg-muted/10 text-muted px-2 py-0.5 text-xs font-medium"
                          >
                            {opt.values.join(', ')}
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
                  <button
                    className={cn(
                      'rounded-button flex h-10 w-10 shrink-0 items-center justify-center transition-colors',
                      item.is_available
                        ? 'bg-primary text-surface hover:bg-primary/90'
                        : 'bg-border text-muted cursor-not-allowed',
                    )}
                    disabled={!item.is_available}
                    aria-label={
                      item.is_available ? `Tambah ${item.name} ke keranjang` : `${item.name} habis`
                    }
                  >
                    <span className="font-button text-sm font-semibold">+</span>
                  </button>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Floating Cart Button (placeholder) */}
      <div className="fixed right-4 bottom-20 left-4 z-40 sm:right-6 sm:left-auto sm:w-48">
        <button className="bg-primary text-surface rounded-pill shadow-card font-button flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold">
          <CoffeeIcon className="h-5 w-5" aria-hidden="true" />
          <span>Keranjang (0)</span>
          <span className="bg-primary/80 text-surface rounded-pill px-2 py-0.5 text-xs font-bold">
            Rp 0
          </span>
        </button>
      </div>
    </div>
  );
};

export default MenuClient;
