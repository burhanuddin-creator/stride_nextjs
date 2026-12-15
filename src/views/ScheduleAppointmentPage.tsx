import Link from 'next/link';
import { phoneHref, site } from '../config/site';
import { BOOKING_OPENS_LABEL } from '../config/booking';
import { CONTACT_FORM_ID } from '../utils/links';
import { Band } from '../components/blocks/Blocks';
import { TealHero } from '../components/blocks/TealHero';
import { BookingGate, WhenBookingOpen } from '../components/booking/BookingGate';
import { SchedulingForm } from '../components/sections/SchedulingForm';
import { AvailabilityNote } from '../components/ui/AvailabilityNote';
import { ButtonLink } from '../components/ui/Button';
import { CallButton } from '../components/ui/CallButton';
import { Eyebrow } from '../components/ui/Eyebrow';
import own from './ScheduleAppointmentPage.module.css';

const MESSAGE_HREF = `/contact#${CONTACT_FORM_ID}`;

/** While online scheduling is paused (src/config/booking.ts): no calendar, no form, no availability requests. */
function PausedPanel() {
  return (
    <div className={own.paused}>
      <div className={own.head}>
        <Eyebrow>Online booking</Eyebrow>
        <h2 id="schedule-form-title" className={own.title}>
          Online scheduling is coming soon.
        </h2>
      </div>
      <p className={own.pausedText}>
        Online scheduling opens {BOOKING_OPENS_LABEL}. In the meantime, call <a href={phoneHref}>{site.phone}</a> or{' '}
        <Link href={MESSAGE_HREF}>send us a message</Link>.
      </p>
      <div className={own.pausedActions}>
        <CallButton variant="clay" />
        <ButtonLink to={MESSAGE_HREF} variant="outline" arrow={false}>
          Send Us a Message
        </ButtonLink>
      </div>
    </div>
  );
}

/** Online booking (the existing three-step SPRY form, unchanged). */
function OpenPanel() {
  return (
    <>
      <div className={own.head}>
        <Eyebrow>Online booking</Eyebrow>
        <h2 id="schedule-form-title" className={own.title}>
          Book an Initial Evaluation.
        </h2>
      </div>
      <SchedulingForm />
    </>
  );
}

/**
 * "Schedule an Appointment" — the single scheduling destination. While online scheduling is paused the server renders
 * the paused message (call or send a message); once open, the online booking of an Initial Evaluation through Laravel
 * and SPRY in three short steps. The decision is made on the server per request (BookingGate), so the booking form is
 * never sent to the browser while paused. If online booking is switched off on the server, the form says so and points
 * to the phone number and the request form. Not indexed (a transactional page).
 */
export default function ScheduleAppointmentPage() {
  return (
    <>
      <TealHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact', to: '/contact' }, { label: 'Schedule an Appointment' }]}
        title="Schedule an Appointment"
        tagline={
          <BookingGate
            open="Book your Initial Evaluation online in three short steps."
            paused="Call the clinic or send us a message to get started."
          />
        }
        note={
          <WhenBookingOpen>
            <AvailabilityNote tone="dark" />
          </WhenBookingOpen>
        }
      />

      <Band tone="warm" labelledBy="schedule-form-title" className={own.band} reveal={false}>
        <div className="container">
          <section className={own.panel} aria-labelledby="schedule-form-title">
            <BookingGate
              open={<OpenPanel />}
              paused={<PausedPanel />}
              fallback={<p className={own.checking}>Checking online scheduling…</p>}
            />
          </section>
        </div>
      </Band>
    </>
  );
}
