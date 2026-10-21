import { useStore } from 'zustand';

import useModalStore from '@/stores/useModalStore';

import type { ModalState } from '@/stores/useModalStore';

/**
 * Mengambil seluruh status modal.
 * @returns seluruh status penyimpanan modal.
 */
function useModal(): ModalState;
/**
 * Mengambil sebagian status modal agar render lebih hemat.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns bagian status yang dipilih.
 */
function useModal<T>(selector: (state: ModalState) => T): T;
/**
 * Menghubungkan komponen ke penyimpanan modal.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns seluruh status atau bagian status yang dipilih.
 */
function useModal<T>(
  selector: (state: ModalState) => T = (state: ModalState): T => state as unknown as T,
): ModalState | T {
  return useStore(useModalStore, selector);
}

export default useModal;
