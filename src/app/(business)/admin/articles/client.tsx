'use client';

import { useActionState, useState } from 'react';

import saveArticleAction from '@/app/(business)/_actions/saveArticle';

import { EditIcon, InfoIcon } from '@/components/element/Icons';
import { formatDate } from '@/helpers/format';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import { ARTICLE_CATEGORY_LABELS, ARTICLE_STATUS_LABELS } from '@/lib/content';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Article } from '@/@types/article';

type AdminArticlesClientProps = {
  /** Daftar artikel. */
  articles: Article[];
};

type SaveArticleState = ActionResult<Article> | null;

/**
 * Client component halaman artikel admin.
 */
const AdminArticlesClient = ({ articles }: AdminArticlesClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<SaveArticleState, FormData>(
    saveArticleAction,
    null,
  );
  const [editing, setEditing] = useState<Article | null>(null);

  useActionToast(state);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Artikel</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Tulis informasi cafe yang dibaca pelanggan.
        </p>
      </header>

      {/* Form artikel */}
      <section className="rounded-card border-border shadow-card border bg-white p-5">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          {editing ? 'Sunting Artikel' : 'Artikel Baru'}
        </h2>

        <form key={editing?.id ?? 'new'} action={formAction} className="space-y-4" noValidate>
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="article-title"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Judul
              </label>
              <input
                id="article-title"
                name="title"
                type="text"
                defaultValue={editing?.title ?? ''}
                placeholder="Contoh: Tips Seduh Manual Brew"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['title'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['title']}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="article-category"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Kategori
              </label>
              <select
                id="article-category"
                name="category"
                defaultValue={editing?.category ?? 'INFO'}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              >
                {Object.entries(ARTICLE_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="article-content"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Isi Artikel
            </label>
            <textarea
              id="article-content"
              name="content"
              rows={6}
              defaultValue={editing?.content ?? ''}
              placeholder="Tulis isi artikel di sini"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['content'] && (
              <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['content']}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="article-status"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Status
            </label>
            <select
              id="article-status"
              name="status"
              defaultValue={editing?.status ?? 'draft'}
              className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            >
              {Object.entries(ARTICLE_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-primary text-surface rounded-button font-button px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {pending ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Artikel'}
            </button>

            {editing ? (
              <button
                type="button"
                onClick={(): void => setEditing(null)}
                className="border-border text-foreground rounded-button font-button border px-4 py-2.5 text-sm font-semibold"
              >
                Batal Sunting
              </button>
            ) : null}
          </div>
        </form>
      </section>

      {/* Daftar artikel */}
      <section className="space-y-3" aria-label="Daftar artikel">
        {articles.length === 0 ? (
          <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
            <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <InfoIcon className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="font-header text-foreground text-lg font-semibold">Belum ada artikel</h2>
            <p className="font-body text-muted mt-2 text-sm font-medium">
              Artikel pertama bisa dibuat lewat formulir di atas.
            </p>
          </article>
        ) : (
          <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/10 text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Judul
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Kategori
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Ditayangkan
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {articles.map((article) => (
                  <tr key={article.id}>
                    <td className="px-4 py-3">
                      <p className="font-body text-foreground font-semibold">{article.title}</p>
                      <p className="font-body text-muted text-xs font-medium">/{article.slug}</p>
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {ARTICLE_CATEGORY_LABELS[article.category]}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'rounded-pill px-2 py-0.5 text-xs font-semibold',
                          article.status === 'published'
                            ? 'bg-success/10 text-success'
                            : 'bg-muted/10 text-muted',
                        )}
                      >
                        {ARTICLE_STATUS_LABELS[article.status]}
                      </span>
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {article.published_at ? formatDate(article.published_at) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={(): void => setEditing(article)}
                        className="text-primary font-button inline-flex items-center gap-1 text-xs font-semibold"
                      >
                        <EditIcon className="h-4 w-4" aria-hidden="true" />
                        Sunting
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminArticlesClient;
