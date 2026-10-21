import { create } from 'zustand';

/** Varian modal yang menentukan ikon dan warna aksen. */
export type ModalVariant = 'info' | 'danger';

/** Opsi wajib saat membuka modal konfirmasi. */
type ModalOption = {
  variant: ModalVariant;
  title: string;
  description: string;
  confirmText: string;
  handleConfirm: () => Promise<void> | void;
  cancelText: string;
  handleCancel: () => Promise<void> | void;
};

/** Data status modal. */
type ModalData = {
  isOpen: boolean;
  /** Penanda proses konfirmasi: tombol dan penutupan terkunci selama true. */
  isLoading: boolean;
  variant: ModalVariant | null;
  title: string | null;
  description: string | null;
  confirmText: string | null;
  handleConfirm: () => Promise<void> | void;
  cancelText: string | null;
  handleCancel: () => Promise<void> | void;
};

/** Aksi untuk membuka, menutup, dan mengunci modal. */
type ModalAction = {
  openModal: (option: ModalOption) => void;
  closeModal: () => void;
  setLoading: (value: boolean) => void;
};

/** Gabungan data dan aksi modal. */
export type ModalState = ModalData & ModalAction;

/** Status awal sebelum ada modal yang dibuka. */
const defaultState: ModalData = {
  isOpen: false,
  isLoading: false,
  variant: null,
  title: null,
  description: null,
  confirmText: null,
  handleConfirm: (): void => {},
  cancelText: null,
  handleCancel: (): void => {},
};

/** Penyimpanan global status modal konfirmasi. */
const useModalStore = create<ModalState>()((set): ModalState => ({
  ...defaultState,
  setLoading: (value: boolean): void => set({ isLoading: value }),
  // Mengisi ulang dari status awal agar sisa opsi modal sebelumnya tidak terbawa.
  openModal: (option: ModalOption): void => set({ ...defaultState, ...option, isOpen: true }),
  // Menutup tampilan tanpa menghapus isi agar transisi keluar tetap utuh.
  closeModal: (): void => set({ isOpen: false }),
}));

export default useModalStore;
