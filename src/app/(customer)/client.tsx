'use client';

import Link from 'next/link';

import {
  CoffeeIcon,
  StampIcon,
  TableIcon,
  CalendarIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BellIcon,
  ClockIcon,
  GiftIcon,
  InfoIcon,
  UserIcon,
} from '@/components/element/Icons';
import { envClient } from '@/config/envClient';

import { formatRupiah } from '@/helpers/currency';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import { STAMP_GOAL, stampProgress } from '@/helpers/stamps';

import type { ReactElement } from 'react';
import type { Booking, Order } from '@/@types/catalog';

type CustomerHomeClientProps = {
  /** Nama pelanggan. */
  userName: string;
  /** Jumlah stamp yang sudah terkumpul. */
  stampCount: number;
  /** Saldo poin loyalitas pelanggan. */
  pointBalance: number;
  /** Jumlah pengumuman yang belum dibaca. */
  unreadCount: number;
  /** Pesanan terakhir pelanggan. */
  lastOrder: Order | null;
  /** Booking terdekat yang masih aktif. */
  upcomingBooking: Booking | null;
};

/**
 * Client component beranda pelanggan.
 */
const CustomerHomeClient = ({
  userName,
  stampCount,
  pointBalance,
  unreadCount,
  lastOrder,
  upcomingBooking,
}: CustomerHomeClientProps): ReactElement => {
  const firstName = userName.split(' ')[0];
  const remaining = Math.max(0, STAMP_GOAL - stampCount);
  const progress = stampProgress(stampCount);

  const features = [
    {
      href: '/menu',
      label: 'Pesan Sekarang',
      description: 'Lihat menu dan pesan dine-in atau take away',
      icon: CoffeeIcon,
      variant: 'primary' as const,
    },
    {
      href: '/booking',
      label: 'Booking Meja',
      description: 'Pilih tanggal, jam, dan meja favorit Anda',
      icon: TableIcon,
      variant: 'secondary' as const,
    },
    {
      href: '/orders',
      label: 'Pesanan Saya',
      description: 'Lacak status pesanan dan riwayat',
      icon: StampIcon,
      variant: 'secondary' as const,
    },
    {
      href: '/promos',
      label: 'Tukar Promo',
      description: 'Tukar poin loyalitas dengan promo',
      icon: GiftIcon,
      variant: 'secondary' as const,
    },
  ] as const;

  return (
    <div className="space-y-6 px-4 pb-24">
      {/* Sapaan & kartu stamp */}
      <section className="space-y-4 pt-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-header text-foreground text-2xl font-bold">Halo, {firstName} ☕</h1>
            <p className="font-body text-muted mt-1 text-sm font-medium">
              Selamat datang kembali di {envClient.appName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 relative flex h-10 w-10 items-center justify-center border transition-colors"
              aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ''}`}
            >
              <BellIcon className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="bg-danger text-surface absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold">
                  {unreadCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/profile"
              className="rounded-button border-border bg-surface text-foreground hover:bg-foreground/5 flex h-10 w-10 items-center justify-center border transition-colors"
              aria-label="Buka profil"
            >
              <UserIcon className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Kartu stamp */}
        <article className="rounded-card border-border shadow-card border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-body text-muted text-sm font-medium">Kartu Stamp</p>
              <p className="font-header text-foreground mt-1 text-lg font-bold">
                {stampCount} / {STAMP_GOAL} stamp
              </p>
              <p className="font-body text-success mt-1 text-xs font-medium">
                {remaining > 0
                  ? `${remaining} stamp lagi untuk minuman gratis!`
                  : 'Kartu stamp penuh, redeem Sekarang!'}
              </p>
            </div>
            <div className="bg-primary/10 text-primary flex h-16 w-16 items-center justify-center rounded-full">
              <StampIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-border rounded-pill mt-4 h-3 overflow-hidden">
            <div
              className="bg-primary rounded-pill h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Kemajuan kartu stamp"
            />
          </div>

          <Link
            href="/stamp"
            className="text-primary hover:text-primary-hover font-button mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
          >
            Lihat kartu stamp
            <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
          </Link>
        </article>

        {/* Kartu poin loyalitas */}
        <article className="rounded-card border-border shadow-card border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-body text-muted text-sm font-medium">Poin Loyalitas</p>
              <p className="font-header text-foreground mt-1 text-lg font-bold">
                {pointBalance} poin
              </p>
              <p className="font-body text-muted mt-1 text-xs font-medium">
                Poin bertambah setiap pesanan selesai dan bisa ditukar promo.
              </p>
            </div>
            <div className="bg-accent/10 text-accent flex h-16 w-16 items-center justify-center rounded-full">
              <ArrowUpIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          </div>

          <Link
            href="/points"
            className="text-primary hover:text-primary-hover font-button mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
          >
            Lihat riwayat poin
            <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
          </Link>
        </article>
      </section>

      {/* Aksi cepat */}
      <section aria-label="Menu utama">
        <div className="grid grid-cols-2 gap-3">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className={cn(
                'rounded-card border-border shadow-card hover:shadow-card-hover flex h-full flex-col items-start gap-3 border bg-white p-4 transition-all',
                feature.variant === 'primary' && 'border-primary/50',
              )}
            >
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-full',
                  feature.variant === 'primary'
                    ? 'bg-primary text-surface hover:bg-primary-hover'
                    : 'bg-primary/10 text-primary',
                )}
              >
                <feature.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="w-full">
                <h3 className="font-header text-foreground text-base font-semibold">
                  {feature.label}
                </h3>
                <p className="font-body text-muted mt-0.5 text-xs font-medium">
                  {feature.description}
                </p>
              </div>
              <span
                className={cn(
                  'absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                  feature.variant === 'primary'
                    ? 'bg-primary text-surface hover:bg-primary-hover'
                    : 'bg-muted text-foreground',
                )}
              >
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Informasi */}
      <section className="space-y-3" aria-label="Informasi cafe">
        <article className="rounded-card border-border shadow-card border bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <CoffeeIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-header text-foreground text-sm font-semibold">
                Pesanan Terakhir
              </h3>
              {lastOrder ? (
                <>
                  <p className="font-body text-muted mt-1 text-xs font-medium">
                    {lastOrder.order_number} • {formatRupiah(lastOrder.total)}
                  </p>
                  <Link
                    href="/orders"
                    className="text-primary hover:text-primary-hover font-button mt-1 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                  >
                    Lihat detail
                    <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <p className="font-body text-muted mt-1 text-xs font-medium">
                  Belum ada riwayat pesanan. Yuk pesan pertama kali!
                </p>
              )}
            </div>
          </div>
        </article>

        <article className="rounded-card border-border shadow-card border bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="bg-warning/10 text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <CalendarIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-header text-foreground text-sm font-semibold">Booking Aktif</h3>
              {upcomingBooking ? (
                <p className="font-body text-muted mt-1 flex items-center gap-1.5 text-xs font-medium">
                  <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {Datetime.formatDateOnly(upcomingBooking.booking_date)} •{' '}
                  {Datetime.formatTime(upcomingBooking.booking_time)} • Meja{' '}
                  {upcomingBooking.table_code ?? '-'}
                </p>
              ) : (
                <p className="font-body text-muted mt-1 text-xs font-medium">
                  Tidak ada booking yang sedang berlangsung.
                </p>
              )}
            </div>
          </div>
        </article>

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/articles"
            className="rounded-card border-border shadow-card hover:shadow-card-hover flex items-center gap-3 border bg-white p-4 transition-all"
          >
            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <InfoIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-header text-foreground text-sm font-semibold">Artikel</h3>
              <p className="font-body text-muted text-xs font-medium">Info terbaru cafe</p>
            </div>
          </Link>

          <Link
            href="/leaderboard"
            className="rounded-card border-border shadow-card hover:shadow-card-hover flex items-center gap-3 border bg-white p-4 transition-all"
          >
            <div className="bg-accent/10 text-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <StampIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-header text-foreground text-sm font-semibold">Peringkat</h3>
              <p className="font-body text-muted text-xs font-medium">Top pelanggan</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default CustomerHomeClient;
