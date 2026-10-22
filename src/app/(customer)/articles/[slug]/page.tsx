import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';

import * as ArticleQuery from '@/app/(customer)/_queries/article';
import { getSession } from '@/lib/session';
import { ARTICLE_CATEGORY_LABELS } from '@/helpers/content';
import * as Datetime from '@/utils/datetime';

import { ArrowLeftIcon } from '@/components/element/Icons';

import type { ReactElement } from 'react';
import type { Article } from '@/@types/article';

type CustomerArticleDetailPageProps = {
  /** Parameter rute: slug artikel. */
  params: Promise<{ slug: string }>;
};

/**
 * Halaman detail artikel pelanggan.
 *
 * Server Component: guard sesi, ambil artikel tayang, render isi artikel.
 */
const CustomerArticleDetailPage = async ({
  params,
}: CustomerArticleDetailPageProps): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const { slug } = await params;
  const article: Article | undefined = await ArticleQuery.getPublishedArticleBySlug(slug);

  if (!article) notFound();

  return (
    <div className="space-y-6 px-4 pb-24">
      <header className="flex items-center gap-3 pt-6">
        <Link
          href="/articles"
          className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
          aria-label="Kembali ke daftar artikel"
        >
          <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
        </Link>
        <h1 className="font-header text-foreground text-xl font-bold">Artikel</h1>
      </header>

      <article className="rounded-card border-border shadow-card border bg-white p-5">
        <span className="bg-primary/10 text-primary rounded-pill px-2 py-0.5 text-xs font-semibold">
          {ARTICLE_CATEGORY_LABELS[article.category]}
        </span>

        <h2 className="font-header text-foreground mt-3 text-xl font-bold">{article.title}</h2>

        <p className="font-body text-muted mt-1 text-xs font-medium">
          {article.published_at ? Datetime.formatDate(article.published_at) : '-'}
        </p>

        <p className="font-body text-foreground mt-4 text-sm leading-relaxed font-medium whitespace-pre-line">
          {article.content}
        </p>
      </article>
    </div>
  );
};

export default CustomerArticleDetailPage;
