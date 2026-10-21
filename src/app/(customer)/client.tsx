'use client';

import Link from 'next/link';

import {
  CoffeeIcon,
  StampIcon,
  TableIcon,
  CalendarIcon,
  ArrowRightIcon,
} from '@/components/element/Icons';
import { envClient } from '@/config/envClient';

import { cn } from '@/helpers/utils';

import type { ReactElement } from 'react';

type CustomerHomeClientProps = {
  userName: string;
};

/**
 * Client component beranda pelanggan.
 */
const CustomerHomeClient = ({ userName }: CustomerHomeClientProps): ReactElement => {
  const firstName = userName.split(' ')[0];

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
  ] as const;

  return (
    <div className="space-y-6 px-4 pb-24">
      {/* Greeting & Stamp Card */}
      <section className="space-y-4 pt-6">
        <div>
          <h1 className="font-header text-foreground text-2xl font-bold">Halo, {firstName} ☕</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            Selamat datang kembali di {envClient.appName}
          </p>
        </div>

        {/* Stamp Card */}
        <article className="rounded-card border-border shadow-card border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-body text-muted text-sm font-medium">Kartu Stamp</p>
              <p className="font-header text-foreground mt-1 text-lg font-bold">7 / 10 stamp</p>
              <p className="font-body text-success mt-1 text-xs font-medium">
                3 stamp lagi untuk minuman gratis!
              </p>
            </div>
            <div className="bg-primary/10 text-primary flex h-16 w-16 items-center justify-center rounded-full">
              <StampIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          </div>
          <div className="bg-border rounded-pill mt-4 h-3 overflow-hidden">
            <div
              className="bg-primary rounded-pill h-full transition-all duration-300"
              style={{ width: '70%' }}
              role="progressbar"
              aria-valuenow={70}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Kemajuan kartu stamp"
            />
          </div>
        </article>
      </section>

      {/* Quick Actions */}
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
                    ? 'bg-primary text-surface'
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
                    ? 'bg-primary text-surface'
                    : 'bg-muted text-foreground',
                )}
              >
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Info Section */}
      <section className="space-y-3" aria-label="Informasi cafe">
        <article className="rounded-card border-border shadow-card border bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <CoffeeIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-header text-foreground text-sm font-semibold">
                Pesan Ulang Favorit
              </h3>
              <p className="font-body text-muted mt-1 text-xs font-medium">
                Belum ada riwayat pesanan. Yuk pesan pertama kali!
              </p>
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
              <p className="font-body text-muted mt-1 text-xs font-medium">
                Tidak ada booking yang sedang berlangsung.
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
};

export default CustomerHomeClient;
