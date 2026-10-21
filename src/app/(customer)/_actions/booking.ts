'use server';

import { revalidatePath } from 'next/cache';

import { ok, toActionResult } from '@/helpers/actionResult';
import { requireRole } from '@/lib/session';
import * as BookingQuery from '@/app/(customer)/_queries/booking';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { Booking, CafeTable } from '@/@types/catalog';

/**
 * Mengambil meja yang tersedia pada slot tanggal dan jam tertentu.
 *
 * @param date - tanggal booking (YYYY-MM-DD).
 * @param time - jam booking (HH:MM).
 * @param partySize - jumlah orang.
 * @returns daftar meja yang bisa dipilih.
 */
const getAvailableTablesAction = async (
  date: string,
  time: string,
  partySize: number,
): Promise<ActionResult<CafeTable[]>> => {
  try {
    await requireRole('customer');

    const tables = await BookingQuery.listAvailableTables(date, time, partySize);

    return ok('TABLES_LOADED', tables);
  } catch (err: unknown) {
    return toActionResult<CafeTable[]>(err);
  }
};

/**
 * Membuat booking meja untuk pelanggan.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `tableId`, `date`, `time`, `partySize`, `notes`.
 * @returns sukses dengan booking yang dibuat.
 */
const createBookingAction = async (
  _prev: ActionResult<Booking> | null,
  formData: FormData,
): Promise<ActionResult<Booking>> => {
  try {
    const user = await requireRole('customer');

    const input = CatalogValidator.validateBookingInput({
      tableId: formData.get('tableId'),
      date: formData.get('date'),
      time: formData.get('time'),
      partySize: formData.get('partySize'),
      notes: formData.get('notes'),
    });

    const booking = await BookingQuery.createBooking({
      customerId: user.id,
      customerName: user.name,
      tableId: input.tableId,
      date: input.date,
      time: input.time,
      partySize: input.partySize,
      notes: input.notes,
    });

    revalidatePath('/booking');
    revalidatePath('/');

    return ok('BOOKING_CREATED', booking);
  } catch (err: unknown) {
    return toActionResult<Booking>(err);
  }
};

export { getAvailableTablesAction };

export default createBookingAction;
