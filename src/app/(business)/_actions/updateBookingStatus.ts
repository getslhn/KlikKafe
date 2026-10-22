'use server';

import { revalidatePath } from 'next/cache';

import { describeBookingStatus } from '@/helpers/auditDetail';
import { ok, toActionResult } from '@/helpers/actionResult';
import { AUDIT_ACTIONS, logAudit } from '@/services/audit';
import { requireRole } from '@/lib/session';
import * as BookingQuery from '@/app/(business)/_queries/booking';
import * as CatalogValidator from '@/validators/catalog';

import type { ActionResult } from '@/@types/globals';
import type { Booking } from '@/@types/catalog';

/**
 * Mengubah status booking (konfirmasi, tolak, atau batal).
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `bookingId` dan `status`.
 * @returns sukses dengan booking yang diperbarui.
 */
const updateBookingStatusAction = async (
  _prev: ActionResult<Booking> | null,
  formData: FormData,
): Promise<ActionResult<Booking>> => {
  try {
    const admin = await requireRole('admin');

    const input = CatalogValidator.validateBookingStatusInput({
      bookingId: formData.get('bookingId'),
      status: formData.get('status'),
    });

    const booking = await BookingQuery.updateBookingStatus(input.bookingId, input.status);

    await logAudit({
      action: AUDIT_ACTIONS.bookingStatusUpdated,
      actor: admin,
      entityType: 'booking',
      entityId: booking.id,
      detail: describeBookingStatus(booking),
    });

    revalidatePath('/admin/bookings');
    revalidatePath('/admin');

    return ok('BOOKING_STATUS_UPDATED', booking);
  } catch (err: unknown) {
    return toActionResult<Booking>(err);
  }
};

export default updateBookingStatusAction;
