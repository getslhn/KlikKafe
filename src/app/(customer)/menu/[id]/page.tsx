import { notFound } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as MenuQuery from '@/app/(customer)/_queries/menu';

import MenuDetailClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman detail item menu.
 * Server Component: guard sesi, ambil item, render client.
 */
const MenuDetailPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'customer') notFound();

  const { id } = await params;
  const item = await MenuQuery.getMenuItemById(id);

  if (!item) notFound();

  return <MenuDetailClient item={item} />;
};

export default MenuDetailPage;
