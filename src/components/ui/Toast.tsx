'use client';

import { useEffect } from 'react';

import { cn } from '@/helpers/utils';
import useToast from '@/hooks/useToast';

import { AlertCircleIcon, CheckCircleIcon, InfoIcon, XIcon } from '@/components/element/Icons';

import type { ToastItem, ToastState, ToastType } from '@/stores/useToastStore';

/** Ikon per jenis notifikasi. */
const TOAST_ICON: Record<ToastType, React.JSX.Element> = {
  success: <CheckCircleIcon aria-hidden="true" className="text-primary h-5 w-5 shrink-0" />,
  info: <InfoIcon aria-hidden="true" className="text-primary h-5 w-5 shrink-0" />,
  error: <AlertCircleIcon aria-hidden="true" className="text-danger h-5 w-5 shrink-0" />,
};

/** Aksen sisi kartu per jenis notifikasi; jenis juga dibedakan lewat ikon. */
const TOAST_ACCENT: Record<ToastType, string> = {
  success: 'border-l-primary',
  info: 'border-l-primary',
  error: 'border-l-danger',
};

/** Durasi tampil sebelum tertutup otomatis (~4–5 detik). */
const TOAST_DURATION_MS = 4500;

type ToastCardProps = {
  toast: ToastItem;
};

/**
 * Satu kartu notifikasi yang tertutup otomatis.
 * @param props - data notifikasi yang tampil.
 * @returns elemen kartu.
 */
const ToastCard = ({ toast }: ToastCardProps): React.JSX.Element => {
  const dismissToast = useToast(
    (state: ToastState): ToastState['dismissToast'] => state.dismissToast,
  );

  // Menjadwalkan penutupan otomatis agar kartu tidak menumpuk di layar.
  useEffect((): (() => void) => {
    const timer = setTimeout((): void => dismissToast(toast.id), TOAST_DURATION_MS);

    return (): void => clearTimeout(timer);
  }, [toast.id, dismissToast]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'animate-slide-up motion-reduce:animate-none',
        'rounded-card border-surface/10 bg-foreground/95 text-surface shadow-card pointer-events-auto flex w-full items-start gap-3 border border-l-4 p-3.5 backdrop-blur-sm',
        TOAST_ACCENT[toast.type],
      )}
    >
      {TOAST_ICON[toast.type]}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description ? (
          <p className="text-surface/70 mt-0.5 text-xs font-medium">{toast.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={(): void => dismissToast(toast.id)}
        className="rounded-button text-surface/60 hover:bg-surface/10 hover:text-surface focus-visible:outline-surface p-1 transition-colors focus-visible:outline-2"
        aria-label="Tutup notifikasi"
      >
        <XIcon aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
};

/**
 * Wadah seluruh antrean notifikasi. Dipasang sekali di root layout.
 * @returns elemen wadah, atau `null` saat antrean kosong.
 */
export const ToastViewport = (): React.JSX.Element | null => {
  const toasts = useToast((state: ToastState): ToastItem[] => state.toasts);

  if (toasts.length === 0) return null;

  // Bawah-tengah di seluler, kanan-atas di layar lebar.
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-70 mx-auto flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:inset-x-auto sm:top-6 sm:right-6 sm:bottom-auto sm:mx-0 sm:w-96">
      {toasts.map((toast: ToastItem): React.JSX.Element => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
