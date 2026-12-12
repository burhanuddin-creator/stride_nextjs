import styles from './AvailabilityNote.module.css';

/**
 * Approved availability message with its qualifying footnote. Display copy only: it never reads or changes the
 * scheduling flow, slots or timezone handling.
 */
export function AvailabilityNote({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <div className={[styles.note, tone === 'dark' ? styles.dark : '', className].filter(Boolean).join(' ')}>
      <p className={styles.message}>
        <span className={styles.dot} aria-hidden="true" />
        Same-day / next-day appointments available*
      </p>
      <p className={styles.footnote}>*Subject to availability.</p>
    </div>
  );
}
