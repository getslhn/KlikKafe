'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import markAnnouncementReadAction from '@/app/(customer)/_actions/markAnnouncementRead';

import { ArrowLeftIcon, BellIcon, CheckIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { AnnouncementView } from '@/@types/announcement';

type CustomerNotificationsClientProps = {
  /** Pengumuman yang tampil untuk pelanggan. */
  announcements: AnnouncementView[];
};

type ReadState = ActionResult | null;

type AnnouncementItemProps = {
  /** Pengumuman yang ditampilkan. */
  announcement: AnnouncementView;
};

type MarkReadButtonProps = {
  /** ID pengumuman, `null` untuk menandai semua. */
  announcementId: string | null;
  /** Label tombol. */
  label: string;
  /** Penanda tombol tampil ringkas tanpa ikon. */
  isGhost?: boolean;
};

/**
 * Tombol penanda pengumuman sudah dibaca.
 */
const MarkReadButton = ({
  announcementId,
  label,
  isGhost = false,
}: MarkReadButtonProps): ReactElement => {
  const [state, formAction, pending] = useActionState<ReadState, FormData>(
    markAnnouncementReadAction,
    null,
  );

  useActionToast(state);

  return (
    <form action={formAction}>
      {announcementId ? <input type="hidden" name="announcementId" value={announcementId} /> : null}
      <button
        type="submit"
        disabled={pending}
        className={cn(
          'font-button rounded-button inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold disabled:opacity-50',
          isGhost
            ? 'border-border text-muted hover:bg-foreground/5 border'
            : 'bg-primary text-surface hover:bg-primary-hover',
        )}
      >
        {isGhost ? null : <CheckIcon className="h-4 w-4" aria-hidden="true" />}
        {pending ? 'Menyimpan...' : label}
      </button>
    </form>
  );
};

/**
 * Satu baris pengumuman beserta tombol tandai dibaca.
 */
const AnnouncementItem = ({ announcement }: AnnouncementItemProps): ReactElement => (
  <li
    className={cn(
      'rounded-card border-border shadow-card border bg-white p-4',
      !announcement.is_read && 'border-primary/50 bg-primary/5',
    )}
  >
    <div className="flex items-start gap-3">
      <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <BellIcon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-header text-foreground text-sm font-semibold">{announcement.title}</h3>
        <p className="font-body text-muted mt-1 text-xs leading-relaxed font-medium whitespace-pre-line">
          {announcement.body}
        </p>
        <p className="font-body text-muted mt-2 text-xs font-medium">
          {Datetime.formatDateTime(announcement.created_at)}
        </p>

        {!announcement.is_read ? (
          <div className="mt-2">
            <MarkReadButton announcementId={announcement.id} label="Tandai dibaca" />
          </div>
        ) : null}
      </div>
    </div>
  </li>
);

/**
 * Client component halaman notifikasi pelanggan.
 */
const CustomerNotificationsClient = ({
  announcements,
}: CustomerNotificationsClientProps): ReactElement => {
  const hasUnread = announcements.some((announcement) => !announcement.is_read);

  return (
    <div className="space-y-6 px-4 pb-24">
      <header className="flex items-center gap-3 pt-6">
        <Link
          href="/"
          className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
        </Link>
        <h1 className="font-header text-foreground flex-1 text-2xl font-bold">Notifikasi</h1>
        {hasUnread ? <MarkReadButton announcementId={null} label="Tandai semua" isGhost /> : null}
      </header>

      {announcements.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <BellIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">
            Belum ada notifikasi
          </h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            Pengumuman baru dari cafe akan tampil di sini.
          </p>
        </article>
      ) : (
        <ul className="space-y-3">
          {announcements.map((announcement) => (
            <AnnouncementItem key={announcement.id} announcement={announcement} />
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerNotificationsClient;
