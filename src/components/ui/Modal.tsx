'use client';

import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';

import { cn } from '@/helpers/utils';
import useModal from '@/hooks/useModal';

import type { ModalVariant } from '@/stores/useModalStore';

type VariantStyle = {
  icon: React.JSX.Element;
  iconBg: string;
  accentBorder: string;
  confirmButton: string;
};

/** Gaya per varian: ikon, latar ikon, garis aksen atas panel, tombol konfirmasi. */
const VARIANT_STYLES: Record<ModalVariant, VariantStyle> = {
  info: {
    icon: (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        className="text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
    iconBg: 'bg-primary/10',
    accentBorder: 'border-primary',
    confirmButton: 'bg-primary text-surface hover:bg-primary-hover focus-visible:ring-primary',
  },
  danger: {
    icon: (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        className="text-danger"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 7V13M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="16.5" r="1" className="fill-danger" />
      </svg>
    ),
    iconBg: 'bg-danger/10',
    accentBorder: 'border-danger',
    confirmButton: 'bg-danger text-surface hover:bg-danger-hover focus-visible:ring-danger',
  },
};

const BUTTON_BASE =
  'font-button min-h-11 cursor-pointer rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50';

const CANCEL_BUTTON =
  'border border-border bg-surface text-foreground hover:bg-foreground/5 focus-visible:ring-foreground/40';

/**
 * Modal konfirmasi global. Dipasang sekali di root layout; dibuka lewat
 * `openModal` dari store.
 * @returns elemen dialog konfirmasi.
 */
const Modal = (): React.JSX.Element => {
  // Pengecualian aturan selector: modal memakai hampir seluruh field state.
  const {
    isOpen,
    isLoading,
    variant,
    title,
    description,
    confirmText,
    cancelText,
    handleConfirm,
    handleCancel,
    setLoading,
    closeModal,
  } = useModal();

  const styles = VARIANT_STYLES[variant ?? 'info'];

  /**
   * Menjalankan konfirmasi dengan penanda memuat, lalu menutup modal.
   * Bila `handleConfirm` melempar galat, modal tetap terbuka dan tombol
   * aktif kembali.
   * @returns janji yang selesai setelah konfirmasi.
   */
  const confirm = async (): Promise<void> => {
    if (isLoading) return;

    setLoading(true);

    try {
      await handleConfirm();
      closeModal();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Membatalkan lalu menutup modal; terkunci saat konfirmasi berjalan.
   * @returns janji yang selesai setelah pembatalan.
   */
  const cancel = async (): Promise<void> => {
    if (isLoading) return;

    await handleCancel();
    closeModal();
  };

  const onConfirmClick = (): void => {
    void confirm();
  };

  const onCancelClick = (): void => {
    void cancel();
  };

  return (
    <Dialog open={isOpen} onClose={onCancelClick} transition className="relative z-50">
      <DialogBackdrop
        transition
        className="bg-backdrop fixed inset-0 backdrop-blur-xs transition-opacity duration-200 ease-out data-closed:opacity-0 motion-reduce:transition-none"
      />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel
          transition
          className={cn(
            'rounded-modal bg-surface shadow-modal relative w-full max-w-md border-t-4 transition duration-200 ease-out data-closed:scale-95 data-closed:opacity-0 motion-reduce:transition-none',
            styles.accentBorder,
          )}
        >
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
                  styles.iconBg,
                )}
              >
                {styles.icon}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="font-header text-foreground/90 text-lg font-bold">
                  {title}
                </DialogTitle>
                <Description className="font-body text-foreground/85 mt-2 text-sm leading-relaxed font-medium">
                  {description}
                </Description>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancelClick}
                disabled={isLoading}
                className={cn(BUTTON_BASE, CANCEL_BUTTON)}
              >
                {cancelText ?? 'Batal'}
              </button>
              <button
                type="button"
                onClick={onConfirmClick}
                disabled={isLoading}
                aria-busy={isLoading}
                className={cn(BUTTON_BASE, styles.confirmButton)}
              >
                {isLoading ? 'Memproses…' : (confirmText ?? 'Konfirmasi')}
              </button>
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default Modal;
