import { redirect } from 'next/navigation';

import * as ArticleQuery from '@/app/(business)/_queries/article';
import { getSession } from '@/lib/session';

import AdminArticlesClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman pengelolaan artikel admin.
 *
 * Server Component: guard sesi, ambil daftar artikel, render client.
 */
const AdminArticlesPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const articles = await ArticleQuery.listArticles();

  return <AdminArticlesClient articles={articles} />;
};

export default AdminArticlesPage;
