import { useStore } from 'zustand';

import useToastStore from '@/stores/useToastStore';

import type { ToastState } from '@/stores/useToastStore';

/**
 * Mengambil seluruh status notifikasi.
 * @returns seluruh status penyimpanan notifikasi.
 */
function useToast(): ToastState;
/**
 * Mengambil sebagian status notifikasi agar render lebih hemat.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns bagian status yang dipilih.
 */
function useToast<T>(selector: (state: ToastState) => T): T;
/**
 * Menghubungkan komponen ke penyimpanan notifikasi.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns seluruh status atau bagian status yang dipilih.
 */
function useToast<T>(
  selector: (state: ToastState) => T = (state: ToastState): T => state as unknown as T,
): ToastState | T {
  return useStore(useToastStore, selector);
}

export default useToast;
