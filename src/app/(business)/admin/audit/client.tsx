'use client';

import Link from 'next/link';

import { InfoIcon } from '@/components/element/Icons';
import Select from '@/components/ui/Select';
import { humanizeAuditDetail } from '@/helpers/auditDetail';
import * as Datetime from '@/utils/datetime';
import { AUDIT_ACTION_LABELS } from '@/helpers/content';

import type { ReactElement } from 'react';
import type { AuditLog } from '@/@types/audit';

type AdminAuditClientProps = {
  /** Catatan aktivitas mutasi. */
  logs: AuditLog[];
  /** Kode aktivitas yang pernah tercatat. */
  actionCodes: string[];
  /** Kode aktivitas yang sedang disaring. */
  selectedAction: string;
};

/**
 * Client component halaman audit log admin.
 */
const AdminAuditClient = ({
  logs,
  actionCodes,
  selectedAction,
}: AdminAuditClientProps): ReactElement => (
  <div className="space-y-6">
    <header>
      <h1 className="font-header text-foreground text-2xl font-bold">Audit Log</h1>
      <p className="font-body text-muted mt-1 text-sm font-medium">
        Catatan aktivitas mutasi data cafe, terbaru lebih dulu.
      </p>
    </header>

    {/* Penyaring aktivitas */}
    <section className="rounded-card border-border shadow-card border bg-white p-4">
      <form method="get" action="/admin/audit" className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <Select
            label="Jenis aktivitas"
            name="action"
            defaultValue={selectedAction}
            options={[
              { value: '', label: 'Semua aktivitas' },
              ...actionCodes.map((code) => ({
                value: code,
                label: AUDIT_ACTION_LABELS[code] ?? code,
              })),
            ]}
          />
        </div>

        <button
          type="submit"
          className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button px-4 py-2.5 text-sm font-semibold"
        >
          Terapkan
        </button>

        {selectedAction ? (
          <Link
            href="/admin/audit"
            className="border-border text-foreground hover:border-primary hover:text-primary rounded-button font-button border px-4 py-2.5 text-sm font-semibold"
          >
            Reset
          </Link>
        ) : null}
      </form>
    </section>

    {/* Daftar catatan */}
    <section className="space-y-3" aria-label="Daftar catatan aktivitas">
      {logs.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <InfoIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">Belum ada catatan</h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Catatan aktivitas akan muncul setelah ada perubahan data.
          </p>
        </article>
      ) : (
        <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
          <table className="w-full text-center text-sm">
            <thead className="bg-muted/10 text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Waktu
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Aktivitas
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Pelaku
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Keterangan
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="font-body text-muted px-4 py-3 whitespace-nowrap">
                    {Datetime.formatDateTime(log.created_at)}
                  </td>
                  <td className="font-body text-foreground px-4 py-3 font-medium">
                    {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                  </td>
                  <td className="font-body text-muted px-4 py-3 whitespace-nowrap">
                    {log.actor_name || '-'}
                  </td>
                  <td className="font-body text-foreground px-4 py-3 text-left">
                    {humanizeAuditDetail(log.action, log.detail) || '-'}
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

export default AdminAuditClient;
