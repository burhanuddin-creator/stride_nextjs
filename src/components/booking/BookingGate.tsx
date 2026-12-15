import { Suspense, type ReactNode } from 'react';
import { connection } from 'next/server';
import { isBookingPaused, serverBookingOpensAt } from '../../config/booking';

async function Gate({ open, paused }: { open: ReactNode; paused: ReactNode }) {
  // Request time only: prerendering stops here, so the pause is decided per request on the server (never frozen into a
  // static page and never decided in the browser). The branch that is not chosen is never sent to the browser.
  await connection();
  return isBookingPaused(new Date(), serverBookingOpensAt()) ? paused : open;
}

/**
 * Renders `open` while online scheduling is open and `paused` while it is paused (src/config/booking.ts). Server
 * component; the decision streams with the page's first response. `fallback` shows only for that instant — keep it
 * neutral (never the booking form).
 */
export function BookingGate({ open, paused, fallback = null }: { open: ReactNode; paused: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <Gate open={open} paused={paused} />
    </Suspense>
  );
}

/** Shows its children only while online scheduling is open (e.g. same-day / next-day availability messages). */
export function WhenBookingOpen({ children }: { children: ReactNode }) {
  return <BookingGate open={children} paused={null} />;
}
