import { useEffect } from 'react';

import { toToast } from '@/helpers/toast';
import useToast from '@/hooks/useToast';

import type { ActionResult } from '@/@types/globals';
import type { ToastState } from '@/stores/useToastStore';

/**
 * Menampilkan toast setiap kali hasil Server Action berubah. Kegagalan
 * validasi per-field (`fieldErrors`) tidak di-toast karena pesannya
 * tampil inline di field.
 *
 * Panggil tepat satu kali per form, di komponen yang memegang
 * `useActionState`. Memanggil di lebih dari satu tempat menghasilkan
 * toast ganda untuk satu hasil.
 *
 * @param result - state dari `useActionState` (`null` sebelum submit).
 * @returns tidak ada.
 */
const useActionToast = (result: ActionResult<unknown> | null): void => {
  const pushToast = useToast((state: ToastState): ToastState['pushToast'] => state.pushToast);

  useEffect((): void => {
    if (!result) return;
    if (result.status === 'error' && result.fieldErrors) return;

    pushToast(toToast(result));
  }, [result, pushToast]);
};

export default useActionToast;
