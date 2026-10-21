import type { ActionResult } from '@/@types/globals';
import type { ToastItem } from '@/stores/useToastStore';

/**
 * Memetakan hasil Server Action ke payload toast.
 *
 * @param result - hasil aksi.
 * @returns payload untuk `pushToast`.
 */
export const toToast = (result: ActionResult<unknown>): Omit<ToastItem, 'id'> => ({
  type: result.status === 'success' ? 'success' : 'error',
  title: result.title,
  description: result.message,
});
