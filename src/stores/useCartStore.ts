import { create } from 'zustand';

import type { CartLine, SelectedOption } from '@/@types/catalog';

/** Data keranjang pelanggan. */
interface CartData {
  /** Baris keranjang. */
  lines: CartLine[];
}

/** Aksi untuk mengelola keranjang. */
interface CartAction {
  /** Menambah item ke keranjang; item dengan opsi sama digabung. */
  addItem: (item: {
    itemId: string;
    name: string;
    price: number;
    quantity: number;
    options: SelectedOption[];
    notes: string;
  }) => void;
  /** Mengubah jumlah satu baris. */
  setQuantity: (key: string, quantity: number) => void;
  /** Menghapus satu baris. */
  removeItem: (key: string) => void;
  /** Mengosongkan keranjang. */
  clearCart: () => void;
}

/** Gabungan data dan aksi keranjang. */
export type CartState = CartData & CartAction;

/**
 * Menghitung kunci unik baris keranjang dari item dan opsi yang dipilih.
 *
 * @param itemId - ID item menu.
 * @param options - opsi yang dipilih.
 * @returns kunci perbandingan baris.
 */
export const optionsKey = (itemId: string, options: SelectedOption[]): string =>
  `${itemId}::${options
    .map((option) => `${option.name}=${option.value}`)
    .sort()
    .join('|')}`;

/** Penyimpanan global keranjang pelanggan. */
const useCartStore = create<CartState>()((set): CartState => ({
  lines: [],
  addItem: (item): void =>
    set((state: CartState): CartData => {
      const key = optionsKey(item.itemId, item.options);
      const existing = state.lines.find(
        (line) => optionsKey(line.itemId, line.options) === key && line.notes === item.notes,
      );

      if (existing) {
        return {
          lines: state.lines.map((line) =>
            optionsKey(line.itemId, line.options) === key && line.notes === item.notes
              ? { ...line, quantity: line.quantity + item.quantity }
              : line,
          ),
        };
      }

      return { lines: [...state.lines, { ...item }] };
    }),
  setQuantity: (key: string, quantity: number): void =>
    set((state: CartState): CartData => ({
      lines:
        quantity <= 0
          ? state.lines.filter((line) => optionsKey(line.itemId, line.options) !== key)
          : state.lines.map((line) =>
              optionsKey(line.itemId, line.options) === key ? { ...line, quantity } : line,
            ),
    })),
  removeItem: (key: string): void =>
    set((state: CartState): CartData => ({
      lines: state.lines.filter((line) => optionsKey(line.itemId, line.options) !== key),
    })),
  clearCart: (): void => set({ lines: [] }),
}));

export default useCartStore;
