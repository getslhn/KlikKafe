import Link from 'next/link';

import { CoffeeIcon } from '@/components/element/Icons';

import type { ReactElement } from 'react';

/**
 * Halaman fallback offline.
 *
 * Server Component statis: dipakai service worker saat navigasi gagal
 * dijangkau jaringan.
 */
const OfflinePage = (): ReactElement => (
  <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
    <div className="bg-primary/10 text-primary mb-6 flex h-20 w-20 items-center justify-center rounded-full">
      <CoffeeIcon className="h-10 w-10" aria-hidden="true" />
    </div>

    <h1 className="font-header text-foreground text-2xl font-bold">Koneksi terputus</h1>
    <p className="font-body text-muted mt-2 max-w-sm text-sm font-medium">
      Halaman ini butuh koneksi internet. Periksa jaringan Anda lalu coba lagi.
    </p>

    <Link
      href="/"
      className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button mt-6 px-5 py-2.5 text-sm font-semibold"
    >
      Kembali ke beranda
    </Link>
  </div>
);

export default OfflinePage;
