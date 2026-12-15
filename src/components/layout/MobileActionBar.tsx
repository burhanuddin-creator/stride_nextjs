import Link from 'next/link';
import { Phone } from 'lucide-react';
import { phoneHref, site } from '../../config/site';
import { SCHEDULE_APPOINTMENT_PATH } from '../../utils/links';
import styles from './MobileActionBar.module.css';

/**
 * Below 1024px (where the header's own "Schedule an Appointment" button moves into the menu): a fixed bottom bar with
 * Call and Schedule an Appointment on every page. Server-rendered, no JavaScript needed. Space for it is reserved in
 * src/styles/global.css (body padding + scroll padding, both including the safe area), so it never covers page content,
 * form controls or footer links; dialogs open in the top layer above it and the open mobile menu sits above it.
 */
export function MobileActionBar() {
  return (
    <nav className={styles.bar} aria-label="Quick clinic actions" data-mobile-action-bar="">
      <a href={phoneHref} className={styles.call} aria-label={`Call Stride at ${site.phone}`}>
        <Phone size={18} strokeWidth={2} aria-hidden="true" />
        <span>Call</span>
      </a>
      <Link href={SCHEDULE_APPOINTMENT_PATH} className={styles.schedule}>
        Schedule an Appointment
      </Link>
    </nav>
  );
}
