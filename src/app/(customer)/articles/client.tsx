'use client';

import Link from 'next/link';

import { ArrowLeftIcon, ArrowRightIcon, InfoIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { ARTICLE_CATEGORY_LABELS } from '@/helpers/content';

import type { ReactElement } from 'react';
import type { Article } from '@/@types/article';

type CustomerArticlesClientProps = {
  /** Artikel yang tayang. */
  articles: Article[];
};

/**
 * Client component halaman artikel pelanggan.
 */
const CustomerArticlesClient = ({ articles }: CustomerArticlesClientProps): ReactElement => (
  <div className="space-y-6 px-4 pb-24">
    <header className="flex items-center gap-3 pt-6">
      <Link
        href="/"
        className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
        aria-label="Kembali ke beranda"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </Link>
      <h1 className="font-header text-foreground text-2xl font-bold">Artikel</h1>
    </header>

    {articles.length === 0 ? (
      <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
        <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <InfoIcon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-header text-foreground text-lg font-semibold">Belum ada artikel</h2>
        <p className="font-body text-muted mt-2 text-sm font-medium">
          Artikel dan info terbaru dari cafe akan tampil di sini.
        </p>
      </article>
    ) : (
      <ul className="space-y-3">
        {articles.map((article) => (
          <li key={article.id}>
            <Link
              href={`/articles/${article.slug}`}
              className="rounded-card border-border shadow-card hover:shadow-card-hover block border bg-white p-4 transition-all"
            >
              <span className="bg-primary/10 text-primary rounded-pill px-2 py-0.5 text-xs font-semibold">
                {ARTICLE_CATEGORY_LABELS[article.category]}
              </span>

              <h2 className="font-header text-foreground mt-2 text-base font-semibold">
                {article.title}
              </h2>

              <p className="font-body text-muted mt-1 line-clamp-2 text-xs font-medium">
                {article.content}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <span className="font-body text-muted text-xs font-medium">
                  {article.published_at ? Datetime.formatDate(article.published_at) : '-'}
                </span>
                <span className="text-primary font-button inline-flex items-center gap-1 text-xs font-semibold">
                  Baca
                  <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default CustomerArticlesClient;
