import { redirect } from 'next/navigation';

import * as AuditQuery from '@/app/(business)/_queries/audit';
import { getSession } from '@/lib/session';

import AdminAuditClient from './client';

import type { ReactElement } from 'react';

type AdminAuditPageProps = {
  /** Parameter query untuk menyaring aktivitas. */
  searchParams: Promise<{ action?: string }>;
};

/**
 * Halaman audit log admin.
 *
 * Server Component: guard sesi, ambil catatan aktivitas terbaru beserta
 * daftar kode aktivitas untuk penyaring, lalu render client.
 */
const AdminAuditPage = async ({ searchParams }: AdminAuditPageProps): Promise<ReactElement> => {
  const user = await getSession();

  if (!user || user.role !== 'admin') redirect('/signin');

  const { action } = await searchParams;
  const [logs, actionCodes] = await Promise.all([
    AuditQuery.listAuditLogs(200, action),
    AuditQuery.listAuditActionCodes(),
  ]);

  return <AdminAuditClient logs={logs} actionCodes={actionCodes} selectedAction={action ?? ''} />;
};

export default AdminAuditPage;
