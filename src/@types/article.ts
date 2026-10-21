/** Kategori artikel informasi cafe. */
export type ArticleCategory = 'PROMO' | 'TIPS' | 'CERITA' | 'INFO';

/** Status artikel: draf atau tayang. */
export type ArticleStatus = 'draft' | 'published';

/** Baris tabel `articles`. */
export type Article = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: ArticleCategory;
  status: ArticleStatus;
  published_at: Date | null;
  author_id: string | null;
  created_at: Date;
  updated_at: Date;
};

/** Input hasil validasi untuk menyimpan artikel. */
export type ArticleInput = {
  /** ID artikel saat menyunting, `null` saat membuat baru. */
  id: string | null;
  /** Judul artikel. */
  title: string;
  /** Isi artikel. */
  content: string;
  /** Kategori artikel. */
  category: ArticleCategory;
  /** Status artikel. */
  status: ArticleStatus;
};
