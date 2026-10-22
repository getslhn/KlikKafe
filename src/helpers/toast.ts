import type { ActionResult } from '@/@types/globals';
import type { ToastItem } from '@/stores/useToastStore';

/**
 * Memetakan hasil Server Action ke payload toast.
 *
 * Bila aksi gagal dengan pesan per-field, pesan field yang pertama
 * ditampilkan karena lebih spesifik daripada pesan umum.
 *
 * @param result - hasil aksi.
 * @returns payload untuk `pushToast`.
 */
export const toToast = (result: ActionResult<unknown>): Omit<ToastItem, 'id'> => {
  const fieldMessage = result.fieldErrors ? Object.values(result.fieldErrors)[0] : undefined;

  return {
    type: result.status === 'success' ? 'success' : 'error',
    title: result.title,
    description: fieldMessage ?? result.message,
  };
};
