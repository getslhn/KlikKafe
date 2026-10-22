/** Kategori menu. */
export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

/** Opsi item menu (ukuran, es/panas, dan sejenisnya). */
export interface MenuItemOption {
  id: string;
  item_id: string;
  name: string;
  values: string[];
  sort_order: number;
}

/** Item menu beserta opsinya. */
export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
  options?: MenuItemOption[];
}

/** Status meja. */
export type TableStatus = 'available' | 'reserved' | 'occupied';

/** Meja cafe. */
export interface CafeTable {
  id: string;
  code: string;
  capacity: number;
  status: TableStatus;
}

/** Status pesanan. */
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

/** Metode pembayaran. */
export type PaymentMethod = 'manual' | 'qris' | 'cash';

/** Opsi yang dipilih untuk satu item pesanan. */
export interface SelectedOption {
  name: string;
  value: string;
}

/** Item pesanan (harga dan nama adalah snapshot saat pesanan dibuat). */
export interface OrderItem {
  id: string;
  order_id: string;
  item_id: string | null;
  name: string;
  price: number;
  quantity: number;
  options: SelectedOption[];
  notes: string;
}

/** Pesanan. */
export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  order_type: 'dine_in' | 'take_away';
  status: OrderStatus;
  table_id: string | null;
  table_code: string | null;
  total: number;
  payment_method: PaymentMethod;
  is_paid: boolean;
  notes: string;
  created_at: string;
  items?: OrderItem[];
}

/** Status booking. */
export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'completed' | 'cancelled';

/** Booking meja. */
export interface Booking {
  id: string;
  customer_id: string | null;
  customer_name: string;
  table_id: string | null;
  table_code: string | null;
  booking_date: string;
  booking_time: string;
  party_size: number;
  status: BookingStatus;
  notes: string;
  created_at: string;
}

/** Satu baris keranjang (state sisi klien). */
export interface CartLine {
  /** ID item menu. */
  itemId: string;
  /** Nama item untuk tampilan. */
  name: string;
  /** Harga satuan. */
  price: number;
  /** Jumlah item. */
  quantity: number;
  /** Opsi yang dipilih. */
  options: SelectedOption[];
  /** Catatan untuk dapur. */
  notes: string;
}

/**
 * Baris pesanan saat pembuatan. `name` dan `price` boleh kosong karena
 * server mengambilnya kembali dari database.
 */
export interface OrderLineInput {
  /** ID item menu. */
  itemId: string;
  /** Nama item (opsional). */
  name?: string;
  /** Harga satuan (opsional). */
  price?: number;
  /** Jumlah item. */
  quantity: number;
  /** Opsi yang dipilih. */
  options: SelectedOption[];
  /** Catatan untuk dapur. */
  notes: string;
}

/** Input checkout yang sudah tervalidasi. */
export interface CheckoutInput {
  /** Tipe pesanan: makan di sini atau bawa pulang. */
  orderType: 'dine_in' | 'take_away';
  /** ID meja (wajib untuk makan di sini). */
  tableId: string | null;
  /** Metode pembayaran. */
  paymentMethod: PaymentMethod;
  /** Catatan umum pesanan. */
  notes: string;
  /** Baris keranjang. */
  lines: CartLine[];
}

/** Input simpan item menu oleh admin. */
export interface MenuItemInput {
  /** ID item; kosong berarti item baru. */
  id: string | null;
  /** ID kategori. */
  categoryId: string;
  /** Nama item. */
  name: string;
  /** Deskripsi singkat. */
  description: string;
  /** Harga dalam rupiah. */
  price: number;
  /** Ketersediaan item. */
  isAvailable: boolean;
  /** Opsi item (nama opsi dan daftar nilainya). */
  options: Array<{ name: string; values: string[] }>;
}

/** Input simpan meja oleh admin. */
export interface TableInput {
  /** ID meja; kosong berarti meja baru. */
  id: string | null;
  /** Kode meja. */
  code: string;
  /** Kapasitas orang. */
  capacity: number;
}

/** Input ubah status pesanan oleh admin. */
export interface OrderStatusInput {
  /** ID pesanan. */
  orderId: string;
  /** Status baru. */
  status: OrderStatus;
  /** Tandai lunas. */
  isPaid: boolean;
}

/** Input ubah status booking oleh admin. */
export interface BookingStatusInput {
  /** ID booking. */
  bookingId: string;
  /** Status baru. */
  status: BookingStatus;
}

/** Input ubah status meja oleh admin. */
export interface TableStatusInput {
  /** ID meja. */
  tableId: string;
  /** Status baru. */
  status: TableStatus;
}

/** Input booking dari pelanggan. */
export interface BookingInput {
  /** ID meja. */
  tableId: string;
  /** Tanggal booking (YYYY-MM-DD). */
  date: string;
  /** Jam booking (HH:MM). */
  time: string;
  /** Jumlah orang. */
  partySize: number;
  /** Catatan tambahan. */
  notes: string;
}

/** Input pesanan manual (walk-in) oleh admin. */
export interface ManualOrderInput {
  /** Nama pelanggan walk-in. */
  customerName: string;
  /** Tipe pesanan: makan di sini atau bawa pulang. */
  orderType: 'dine_in' | 'take_away';
  /** ID meja (wajib untuk makan di sini). */
  tableId: string | null;
  /** Metode pembayaran. */
  paymentMethod: PaymentMethod;
  /** Catatan umum pesanan. */
  notes: string;
  /** Baris pesanan. Harga diambil dari database. */
  lines: Array<{
    /** ID item menu. */
    itemId: string;
    /** Jumlah item. */
    quantity: number;
    /** Opsi yang dipilih. */
    options: SelectedOption[];
    /** Catatan untuk dapur. */
    notes: string;
  }>;
}
