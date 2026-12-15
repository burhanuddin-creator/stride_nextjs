/**
 * Online scheduling pause (website side).
 *
 * Online booking stays closed until midnight on January 15, 2027 in the clinic's time zone (America/Chicago — Central
 * Standard Time, UTC−6, in January). Until then /contact/schedule-appointment shows a "scheduling opens …" message with
 * the phone number and the general contact form instead of the booking form, and same-day / next-day availability
 * claims are hidden.
 *
 * The check runs on the SERVER for every request (src/components/booking/BookingGate.tsx, behind `connection()`), never
 * only in the browser, and never at build time — so the page reopens on its own at the opening moment without a
 * rebuild, and no build can freeze the paused or open state.
 *
 * The server-only BOOKING_OPENS_AT variable (ISO 8601 with offset, e.g. 2027-01-15T00:00:00-06:00) can move the date
 * without a code change. This is display only: the Laravel API must refuse bookings itself (see the backend guard in
 * the handover notes) — the website cannot enforce that on its own.
 */

/** Midnight, January 15, 2027, America/Chicago (CST = UTC−6). */
export const DEFAULT_BOOKING_OPENS_AT = '2027-01-15T00:00:00-06:00';

/** Visible wording for the opening date. Keep in step with DEFAULT_BOOKING_OPENS_AT. */
export const BOOKING_OPENS_LABEL = 'January 15, 2027';

/** Parses an ISO 8601 date-time; a missing or invalid value falls back to the default opening moment. */
export function parseBookingOpensAt(value: string | undefined): Date {
  const parsed = value ? new Date(value.trim()) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date(DEFAULT_BOOKING_OPENS_AT);
}

/** True while online scheduling is closed. */
export function isBookingPaused(now: Date, opensAt: Date): boolean {
  return now.getTime() < opensAt.getTime();
}

/** Server only: the opening moment for this request (BOOKING_OPENS_AT override, else the default). */
export function serverBookingOpensAt(): Date {
  return parseBookingOpensAt(process.env.BOOKING_OPENS_AT);
}
