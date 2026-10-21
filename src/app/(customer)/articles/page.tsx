import { redirect } from 'next/navigation';

import * as ArticleQuery from '@/app/(customer)/_queries/article';
import { getSession } from '@/lib/session';

import CustomerArticlesClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman artikel pelanggan.
 *
 * Server Component: guard sesi, ambil artikel yang tayang, render client.
 */
const CustomerArticlesPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') redirect('/signin');

  const articles = await ArticleQuery.listPublishedArticles();

  return <CustomerArticlesClient articles={articles} />;
};

export default CustomerArticlesPage;
