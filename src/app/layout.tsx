import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans, Manrope } from 'next/font/google';
import React from 'react';
import '@/styles/global.css';

import Modal from '@/components/ui/Modal';
import { ToastViewport } from '@/components/ui/Toast';
import ServiceWorkerRegister from '@/components/element/ServiceWorkerRegister';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'KlikKafe',
  description: 'Aplikasi cafe untuk memesan makanan, minuman, dan booking meja.',
  applicationName: 'KlikKafe',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'KlikKafe',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/klikkafe.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#3F7D58',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakartaSans.variable} ${manrope.variable}`}>
      <head>
        <link rel="icon" href="/klikkafe.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-body bg-background text-foreground min-h-screen antialiased">
        {children}
        <Modal />
        <ToastViewport />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
