'use client';

import { useActionState, useState } from 'react';

import saveAnnouncementAction from '@/app/(business)/_actions/saveAnnouncement';

import { BellIcon, EditIcon } from '@/components/element/Icons';
import { formatDateTime } from '@/helpers/format';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';
import { ANNOUNCEMENT_TARGET_LABELS } from '@/lib/content';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { Announcement, AnnouncementTarget } from '@/@types/announcement';

type AdminAnnouncementsClientProps = {
  /** Daftar pengumuman. */
  announcements: Announcement[];
};

type SaveAnnouncementState = ActionResult<Announcement> | null;

/**
 * Client component halaman pengumuman admin.
 */
const AdminAnnouncementsClient = ({
  announcements,
}: AdminAnnouncementsClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<SaveAnnouncementState, FormData>(
    saveAnnouncementAction,
    null,
  );
  const [editing, setEditing] = useState<Announcement | null>(null);

  useActionToast(state);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-header text-foreground text-2xl font-bold">Pengumuman</h1>
        <p className="font-body text-muted mt-1 text-sm font-medium">
          Kirim pengumuman ke admin atau pelanggan.
        </p>
      </header>

      {/* Form pengumuman */}
      <section className="rounded-card border-border shadow-card border bg-white p-5">
        <h2 className="font-header text-foreground mb-4 text-lg font-semibold">
          {editing ? 'Sunting Pengumuman' : 'Pengumuman Baru'}
        </h2>

        <form key={editing?.id ?? 'new'} action={formAction} className="space-y-4" noValidate>
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

          <div>
            <label
              htmlFor="announcement-title"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Judul
            </label>
            <input
              id="announcement-title"
              name="title"
              type="text"
              defaultValue={editing?.title ?? ''}
              placeholder="Contoh: Promo akhir pekan"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['title'] && (
              <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['title']}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="announcement-body"
              className="font-body text-foreground mb-2 block text-sm font-medium"
            >
              Isi Pengumuman
            </label>
            <textarea
              id="announcement-body"
              name="body"
              rows={4}
              defaultValue={editing?.body ?? ''}
              placeholder="Tulis isi pengumuman di sini"
              className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
            />
            {state?.fieldErrors?.['body'] && (
              <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['body']}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label
                htmlFor="announcement-target"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Sasaran
              </label>
              <select
                id="announcement-target"
                name="targetRole"
                defaultValue={editing?.target_role ?? 'customer'}
                className="rounded-input border-border bg-surface text-foreground focus:ring-primary/20 border p-3 text-sm focus:ring-2 focus:outline-none"
              >
                {Object.entries(ANNOUNCEMENT_TARGET_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 pt-7 text-sm font-medium">
              <input
                type="checkbox"
                name="isActive"
                value="true"
                defaultChecked={editing?.is_active ?? true}
                className="accent-primary h-4 w-4"
              />
              Aktif
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-primary text-surface rounded-button font-button px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {pending ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Kirim Pengumuman'}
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

      {/* Daftar pengumuman */}
      <section className="space-y-3" aria-label="Daftar pengumuman">
        {announcements.length === 0 ? (
          <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
            <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <BellIcon className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="font-header text-foreground text-lg font-semibold">
              Belum ada pengumuman
            </h2>
            <p className="font-body text-muted mt-2 text-sm font-medium">
              Pengumuman pertama bisa dibuat lewat formulir di atas.
            </p>
          </article>
        ) : (
          <div className="rounded-card border-border shadow-card overflow-x-auto border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/10 text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Pengumuman
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Sasaran
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Dibuat
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {announcements.map((announcement) => (
                  <tr key={announcement.id}>
                    <td className="px-4 py-3">
                      <p className="font-body text-foreground font-semibold">
                        {announcement.title}
                      </p>
                      <p className="font-body text-muted line-clamp-1 text-xs font-medium">
                        {announcement.body}
                      </p>
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {ANNOUNCEMENT_TARGET_LABELS[announcement.target_role as AnnouncementTarget]}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'rounded-pill px-2 py-0.5 text-xs font-semibold',
                          announcement.is_active
                            ? 'bg-success/10 text-success'
                            : 'bg-muted/10 text-muted',
                        )}
                      >
                        {announcement.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="font-body text-muted px-4 py-3">
                      {formatDateTime(announcement.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={(): void => setEditing(announcement)}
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

export default AdminAnnouncementsClient;
