import { AppError } from '@/helpers/appError';

import * as CatalogInput from '@/validators/inputs/catalog';
import * as UserInput from '@/validators/inputs/user';

import type {
  BookingInput,
  BookingStatusInput,
  CartLine,
  CheckoutInput,
  ManualOrderInput,
  MenuItemInput,
  OrderStatusInput,
  TableInput,
  TableStatusInput,
} from '@/@types/catalog';

/** Batas panjang catatan umum pesanan. */
const MAX_ORDER_NOTES = 200;

/**
 * Memvalidasi dan membersihkan baris keranjang dari payload klien.
 *
 * @param value - nilai mentah (hasil `JSON.parse`).
 * @returns baris keranjang yang bersih. Melempar `AppError("VALIDATION")`.
 */
const parseCartLines = (value: unknown): CartLine[] => {
  if (!Array.isArray(value)) throw new AppError('VALIDATION', { lines: 'Keranjang tidak valid.' });

  if (value.length === 0) throw new AppError('VALIDATION', { lines: 'Keranjang masih kosong.' });

  if (value.length > 50) {
    throw new AppError('VALIDATION', { lines: 'Keranjang terlalu banyak item.' });
  }

  return value.map((raw) => {
    const source = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
    const fieldErrors: Record<string, string> = {};

    const quantityError = CatalogInput.validateQuantity(source['quantity']);
    const priceError = CatalogInput.validatePrice(source['price']);
    const notesError = CatalogInput.validateNotes(source['notes']);
    const idError = UserInput.validateId(source['itemId']);

    if (idError) fieldErrors['itemId'] = idError;
    if (quantityError) fieldErrors['quantity'] = quantityError;
    if (priceError) fieldErrors['price'] = priceError;
    if (notesError) fieldErrors['notes'] = notesError;

    const options = Array.isArray(source['options'])
      ? source['options'].map((option) => {
          const optionSource = (
            typeof option === 'object' && option !== null ? option : {}
          ) as Record<string, unknown>;

          return {
            name: String(optionSource['name'] ?? '').slice(0, 100),
            value: String(optionSource['value'] ?? '').slice(0, 100),
          };
        })
      : [];

    if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

    return {
      itemId: String(source['itemId']),
      name: String(source['name'] ?? '').slice(0, 150),
      price: Number.parseInt(String(source['price']), 10),
      quantity: Number.parseInt(String(source['quantity']), 10),
      options,
      notes: String(source['notes'] ?? '')
        .trim()
        .slice(0, 200),
    };
  });
};

/**
 * Memvalidasi payload checkout pelanggan.
 *
 * @param input - nilai mentah (dari `FormData`).
 * @returns input bersih bertipe `CheckoutInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateCheckout = (input: unknown): CheckoutInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const orderType = source['orderType'] === 'take_away' ? 'take_away' : 'dine_in';
  const paymentMethod =
    source['paymentMethod'] === 'qris' || source['paymentMethod'] === 'cash'
      ? source['paymentMethod']
      : 'manual';

  const tableId = source['tableId'] ? String(source['tableId']) : null;

  if (orderType === 'dine_in' && !tableId) {
    fieldErrors['tableId'] = 'Pilih meja untuk makan di sini.';
  }

  if (tableId) {
    const tableIdError = UserInput.validateId(tableId);

    if (tableIdError) fieldErrors['tableId'] = tableIdError;
  }

  const notes = String(source['notes'] ?? '').trim();

  if (notes.length > MAX_ORDER_NOTES) {
    fieldErrors['notes'] = `Catatan maksimal ${MAX_ORDER_NOTES} karakter.`;
  }

  let lines: CartLine[] = [];

  try {
    lines = parseCartLines(source['lines']);
  } catch (err: unknown) {
    if (err instanceof AppError && err.fieldErrors) {
      Object.assign(fieldErrors, err.fieldErrors);
    } else {
      fieldErrors['lines'] = 'Keranjang tidak valid.';
    }
  }

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return { orderType, tableId, paymentMethod, notes, lines };
};

/**
 * Memvalidasi input simpan item menu oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `MenuItemInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateMenuItemInput = (input: unknown): MenuItemInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const id = source['id'] ? String(source['id']) : null;
  const name = String(source['name'] ?? '').trim();
  const description = String(source['description'] ?? '').trim();

  const idError = id ? UserInput.validateId(id) : undefined;
  const nameError = UserInput.validateName(name);
  const categoryIdError = UserInput.validateId(source['categoryId']);
  const priceError = CatalogInput.validatePrice(source['price']);

  if (idError) fieldErrors['id'] = idError;
  if (nameError) fieldErrors['name'] = nameError;
  if (categoryIdError) fieldErrors['categoryId'] = categoryIdError;
  if (priceError) fieldErrors['price'] = priceError;

  if (description.length > 300) fieldErrors['description'] = 'Deskripsi maksimal 300 karakter.';

  const rawOptions = Array.isArray(source['options']) ? source['options'] : [];

  const options = rawOptions
    .map((raw) => {
      const optionSource = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<
        string,
        unknown
      >;
      const optionName = String(optionSource['name'] ?? '')
        .trim()
        .slice(0, 100);
      const values = Array.isArray(optionSource['values'])
        ? optionSource['values'].map((value) => String(value).trim().slice(0, 100)).filter(Boolean)
        : [];

      if (!optionName || values.length === 0) return null;

      return { name: optionName, values };
    })
    .filter((option): option is { name: string; values: string[] } => option !== null);

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    id,
    categoryId: String(source['categoryId']),
    name,
    description,
    price: Number.parseInt(String(source['price']), 10),
    isAvailable: source['isAvailable'] === true || source['isAvailable'] === 'true',
    options,
  };
};

/**
 * Memvalidasi input simpan meja oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `TableInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateTableInput = (input: unknown): TableInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const id = source['id'] ? String(source['id']) : null;
  const code = String(source['code'] ?? '')
    .trim()
    .toUpperCase();

  const idError = id ? UserInput.validateId(id) : undefined;
  const codeError = CatalogInput.validateTableCode(code);
  const capacityError = CatalogInput.validateCapacity(source['capacity']);

  if (idError) fieldErrors['id'] = idError;
  if (codeError) fieldErrors['code'] = codeError;
  if (capacityError) fieldErrors['capacity'] = capacityError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    id,
    code,
    capacity: Number.parseInt(String(source['capacity']), 10),
  };
};

/**
 * Memvalidasi input pesanan manual (walk-in) oleh admin.
 *
 * Harga tidak diambil dari klien; nanti dihitung ulang dari database.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `ManualOrderInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateManualOrder = (input: unknown): ManualOrderInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const customerName = String(source['customerName'] ?? '').trim();
  const nameError = UserInput.validateName(customerName);

  if (nameError) fieldErrors['customerName'] = nameError;

  const orderType = source['orderType'] === 'take_away' ? 'take_away' : 'dine_in';
  const paymentMethod =
    source['paymentMethod'] === 'qris' || source['paymentMethod'] === 'cash'
      ? source['paymentMethod']
      : 'manual';

  const tableId = source['tableId'] ? String(source['tableId']) : null;

  if (orderType === 'dine_in' && !tableId) {
    fieldErrors['tableId'] = 'Pilih meja untuk makan di sini.';
  }

  if (tableId) {
    const tableIdError = UserInput.validateId(tableId);

    if (tableIdError) fieldErrors['tableId'] = tableIdError;
  }

  const notes = String(source['notes'] ?? '').trim();

  if (notes.length > MAX_ORDER_NOTES) {
    fieldErrors['notes'] = `Catatan maksimal ${MAX_ORDER_NOTES} karakter.`;
  }

  const rawLines = Array.isArray(source['lines']) ? source['lines'] : [];

  if (rawLines.length === 0) fieldErrors['lines'] = 'Pilih minimal satu menu.';

  const lines = rawLines.map((raw) => {
    const lineSource = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<
      string,
      unknown
    >;

    const itemIdError = UserInput.validateId(lineSource['itemId']);
    const quantityError = CatalogInput.validateQuantity(lineSource['quantity']);

    if (itemIdError) fieldErrors['itemId'] = itemIdError;
    if (quantityError) fieldErrors['quantity'] = quantityError;

    const options = Array.isArray(lineSource['options'])
      ? lineSource['options'].map((option) => {
          const optionSource = (
            typeof option === 'object' && option !== null ? option : {}
          ) as Record<string, unknown>;

          return {
            name: String(optionSource['name'] ?? '').slice(0, 100),
            value: String(optionSource['value'] ?? '').slice(0, 100),
          };
        })
      : [];

    return {
      itemId: String(lineSource['itemId'] ?? ''),
      quantity: Number.parseInt(String(lineSource['quantity'] ?? '1'), 10),
      options,
      notes: String(lineSource['notes'] ?? '')
        .trim()
        .slice(0, 200),
    };
  });

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return { customerName, orderType, tableId, paymentMethod, notes, lines };
};

/**
 * Memvalidasi input ubah status pesanan oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `OrderStatusInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateOrderStatusInput = (input: unknown): OrderStatusInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const orderId = String(source['orderId'] ?? '');
  const orderIdError = UserInput.validateId(orderId);
  const statusError = CatalogInput.validateOrderStatus(source['status']);

  if (orderIdError) fieldErrors['orderId'] = orderIdError;
  if (statusError) fieldErrors['status'] = statusError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    orderId,
    status: source['status'] as OrderStatusInput['status'],
    isPaid: source['isPaid'] === true || source['isPaid'] === 'true',
  };
};

/**
 * Memvalidasi input ubah status booking oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `BookingStatusInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateBookingStatusInput = (input: unknown): BookingStatusInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const bookingId = String(source['bookingId'] ?? '');
  const bookingIdError = UserInput.validateId(bookingId);
  const statusError = CatalogInput.validateBookingStatus(source['status']);

  if (bookingIdError) fieldErrors['bookingId'] = bookingIdError;
  if (statusError) fieldErrors['status'] = statusError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    bookingId,
    status: source['status'] as BookingStatusInput['status'],
  };
};

/**
 * Memvalidasi input ubah status meja oleh admin.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `TableStatusInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateTableStatusInput = (input: unknown): TableStatusInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const tableId = String(source['tableId'] ?? '');
  const tableIdError = UserInput.validateId(tableId);
  const statusError = CatalogInput.validateTableStatus(source['status']);

  if (tableIdError) fieldErrors['tableId'] = tableIdError;
  if (statusError) fieldErrors['status'] = statusError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    tableId,
    status: source['status'] as TableStatusInput['status'],
  };
};

/**
 * Memvalidasi booking dari pelanggan.
 *
 * @param input - nilai mentah.
 * @returns input bersih bertipe `BookingInput`. Melempar `AppError("VALIDATION")`.
 */
export const validateBookingInput = (input: unknown): BookingInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};

  const tableId = String(source['tableId'] ?? '');
  const date = String(source['date'] ?? '');
  const time = String(source['time'] ?? '');

  const tableIdError = UserInput.validateId(tableId);
  const dateError = CatalogInput.validateBookingDate(date);
  const timeError = CatalogInput.validateBookingTime(time);
  const partySizeError = CatalogInput.validatePartySize(source['partySize']);
  const notesError = CatalogInput.validateNotes(source['notes']);

  if (tableIdError) fieldErrors['tableId'] = tableIdError;
  if (dateError) fieldErrors['date'] = dateError;
  if (timeError) fieldErrors['time'] = timeError;
  if (partySizeError) fieldErrors['partySize'] = partySizeError;
  if (notesError) fieldErrors['notes'] = notesError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    tableId,
    date,
    time,
    partySize: Number.parseInt(String(source['partySize']), 10),
    notes: String(source['notes'] ?? '')
      .trim()
      .slice(0, 200),
  };
};
