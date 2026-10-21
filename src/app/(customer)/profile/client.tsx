'use client';

import Link from 'next/link';

import customerSignOutAction from '@/app/(auth)/_actions/customerSignOut';

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  LogoutIcon,
  PhoneIcon,
  StampIcon,
  UserIcon,
} from '@/components/element/Icons';
import { formatDate } from '@/helpers/format';

import type { ReactElement } from 'react';

type ProfileClientProps = {
  /** Nama pelanggan. */
  name: string;
  /** Nomor HP pelanggan. */
  phone: string;
  /** Jumlah stamp pelanggan. */
  stampCount: number;
  /** Tanggal pelanggan terdaftar (ISO). */
  createdAt: string;
};

/**
 * Client component halaman profil pelanggan.
 */
const ProfileClient = ({
  name,
  phone,
  stampCount,
  createdAt,
}: ProfileClientProps): ReactElement => {
  const menus = [
    {
      href: '/stamp',
      label: 'Kartu Stamp',
      description: `${stampCount} stamp terkumpul`,
      icon: StampIcon,
    },
    {
      href: '/orders',
      label: 'Pesanan Saya',
      description: 'Riwayat dan status pesanan',
      icon: ArrowRightIcon,
    },
    {
      href: '/booking',
      label: 'Booking Saya',
      description: 'Riwayat dan status booking',
      icon: ArrowRightIcon,
    },
  ] as const;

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
        <h1 className="font-header text-foreground text-2xl font-bold">Profil</h1>
      </header>

      {/* Identitas */}
      <article className="rounded-card border-border shadow-card border bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 text-primary flex h-16 w-16 shrink-0 items-center justify-center rounded-full">
            <UserIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-header text-foreground truncate text-lg font-bold">{name}</h2>
            <p className="font-body text-muted mt-0.5 flex items-center gap-1.5 text-sm font-medium">
              <PhoneIcon className="h-4 w-4" aria-hidden="true" />
              {phone}
            </p>
            <p className="font-body text-muted mt-0.5 text-xs font-medium">
              Member sejak {formatDate(createdAt)}
            </p>
          </div>
        </div>
      </article>

      {/* Menu profil */}
      <ul className="space-y-3">
        {menus.map((menu) => (
          <li key={menu.href}>
            <Link
              href={menu.href}
              className="rounded-card border-border shadow-card hover:bg-foreground/5 flex items-center gap-3 border bg-white p-4 transition-colors"
            >
              <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                <menu.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-header text-foreground text-sm font-semibold">{menu.label}</h3>
                <p className="font-body text-muted mt-0.5 text-xs font-medium">
                  {menu.description}
                </p>
              </div>
              <ArrowRightIcon className="text-muted h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {/* Keluar */}
      <form
        action={async (): Promise<void> => {
          await customerSignOutAction();
        }}
      >
        <button
          type="submit"
          className="rounded-button border-danger/30 text-danger hover:bg-danger/10 flex h-12 w-full items-center justify-center gap-2 border text-sm font-semibold transition-colors"
        >
          <LogoutIcon className="h-5 w-5" aria-hidden="true" />
          Keluar
        </button>
      </form>
    </div>
  );
};

export default ProfileClient;
