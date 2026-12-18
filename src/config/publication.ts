/**
 * Publication dates for the four supplied policy documents (src/content/legal/*.md). Each document's
 * `{{publication_date}}` tokens (six in all) are filled from here — never from today's date at build time, and never
 * from a guessed effective date.
 *
 * Each value is the ISO date (YYYY-MM-DD) the document takes effect, as approved by the clinic. All four were confirmed
 * for publication on 17 December 2026. Do not backdate the Notice of Privacy Practices. On later edits, keep the
 * original effective date and track the update separately.
 *
 * `null` = not yet approved: the page shows "Draft for review — publication date pending" (on screen and in print),
 * carries a noindex tag and stays out of the sitemap — do not publish a draft to production.
 */
export const LEGAL_PUBLICATION_DATES: Record<'privacyPolicy' | 'terms' | 'noticeOfPrivacyPractices' | 'goodFaithEstimate', string | null> = {
  privacyPolicy: '2026-12-17',
  terms: '2026-12-17',
  noticeOfPrivacyPractices: '2026-12-17',
  goodFaithEstimate: '2026-12-17',
};

export type LegalDocumentKey = keyof typeof LEGAL_PUBLICATION_DATES;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2027-01-15" → "January 15, 2027". Throws on anything else, so a typo fails the build instead of printing a wrong date. */
export function formatPublicationDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = match ? Number(match[2]) : 0;
  const day = match ? Number(match[3]) : 0;
  const real = match ? new Date(Date.UTC(Number(match[1]), month - 1, day)) : null;
  if (!match || !real || real.getUTCMonth() !== month - 1 || real.getUTCDate() !== day) throw new Error(`Invalid publication date: ${iso}`);
  return `${MONTHS[month - 1]} ${day}, ${match[1]}`;
}

/** The configured date, formatted, or null while the document is a draft. */
export function publicationDate(key: LegalDocumentKey): string | null {
  const iso: string | null = LEGAL_PUBLICATION_DATES[key];
  return iso ? formatPublicationDate(iso) : null;
}
