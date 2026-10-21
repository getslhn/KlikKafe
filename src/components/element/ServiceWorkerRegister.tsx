'use client';

import { useEffect } from 'react';

/**
 * Komponen pendaftaran service worker (PWA).
 *
 * Client Component: registering service worker hanya bisa dilakukan di
 * sisi peramban. Pendaftaran dibungkus penanganan error agar aplikasi
 * tetap berjalan normal bila service worker tidak didukung.
 */
const ServiceWorkerRegister = (): null => {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const register = async (): Promise<void> => {
      try {
        await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      } catch {
        // Diabaikan: service worker bersifat opsional.
      }
    };

    void register();
  }, []);

  return null;
};

export default ServiceWorkerRegister;
