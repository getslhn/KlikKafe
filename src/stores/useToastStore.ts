import { create } from 'zustand';

/** Jenis notifikasi yang menentukan ikon dan aksen. */
export type ToastType = 'success' | 'info' | 'error';

/** Satu notifikasi yang tampil di layar. */
export interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  description?: string;
}

/** Data antrean notifikasi. */
interface ToastData {
  toasts: ToastItem[];
}

/** Aksi untuk mengelola antrean notifikasi. */
interface ToastAction {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: number) => void;
  clearToasts: () => void;
}

/** Gabungan data dan aksi notifikasi. */
export type ToastState = ToastData & ToastAction;

/** Batas antrean agar notifikasi tidak menumpuk di layar. */
const MAX_TOASTS = 3;

/** Pencacah ID unik selama sesi berjalan. */
let toastId = 0;

/** Penyimpanan global antrean notifikasi. */
const useToastStore = create<ToastState>()((set): ToastState => ({
  toasts: [],
  pushToast: (toast: Omit<ToastItem, 'id'>): void =>
    set((state: ToastState): ToastData => ({
      toasts: [...state.toasts, { ...toast, id: ++toastId }].slice(-MAX_TOASTS),
    })),
  dismissToast: (id: number): void =>
    set((state: ToastState): ToastData => ({
      toasts: state.toasts.filter((item: ToastItem): boolean => item.id !== id),
    })),
  clearToasts: (): void => set({ toasts: [] }),
}));

export default useToastStore;
