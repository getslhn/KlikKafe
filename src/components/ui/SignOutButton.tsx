'use client';

import { SignOutIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';
import useModal from '@/hooks/useModal';

import type { ModalState } from '@/stores/useModalStore';

type SignOutButtonProps = {
  /** Server Action yang membersihkan sesi pengguna. */
  signOutAction: () => Promise<unknown>;
  /** Label tombol. */
  label?: string;
  /** Kelas tambahan pada tombol, mis. untuk warna dan ukuran. */
  className?: string;
};

/**
 * Tombol keluar yang selalu meminta konfirmasi lewat modal varian
 * `danger`, supaya pengguna tidak keluar dari akun tanpa sengaja.
 *
 * @param props - properti tombol.
 * @returns tombol keluar.
 */
const SignOutButton = ({
  signOutAction,
  label = 'Keluar',
  className,
}: SignOutButtonProps): React.JSX.Element => {
  const openModal = useModal((state: ModalState) => state.openModal);
  const closeModal = useModal((state: ModalState) => state.closeModal);

  /**
   * Membuka modal konfirmasi keluar.
   */
  const requestSignOut = (): void => {
    openModal({
      variant: 'danger',
      title: 'Keluar dari akun?',
      description: 'Sesi Anda akan diakhiri. Silakan masuk kembali untuk melanjutkan.',
      confirmText: 'Keluar',
      cancelText: 'Batal',
      handleConfirm: async (): Promise<void> => {
        // Modal ditutup lebih dulu supaya tidak ikut bertahan saat
        // server action mengalihkan pengguna ke halaman masuk.
        closeModal();

        await signOutAction();
      },
      handleCancel: (): void => {},
    });
  };

  return (
    <button
      type="button"
      onClick={requestSignOut}
      className={cn(
        'rounded-button flex w-full items-center justify-center gap-2 border text-sm font-medium transition-colors',
        className,
      )}
    >
      <SignOutIcon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
};

export default SignOutButton;
