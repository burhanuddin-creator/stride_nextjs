/**
 * The site's policy pages: the four supplied documents (src/content/legal/*.md) and the Accessibility page. Plain
 * data only (no React, no document text), so src/data/sitemap.ts and src/proxy.ts can import it.
 */
import { LEGAL_PUBLICATION_DATES, type LegalDocumentKey } from '../config/publication';

export interface LegalPage {
  key: LegalDocumentKey;
  path: string;
  /** Footer link text. */
  label: string;
  /** Browser title (the page's H1 is the document's own title). */
  title: string;
  description: string;
}

export const LEGAL_PAGES: readonly LegalPage[] = [
  {
    key: 'privacyPolicy',
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy',
    description: 'How Stride Physical Therapy, PLLC collects, uses and protects information submitted through its website.',
  },
  {
    key: 'terms',
    path: '/terms',
    label: 'Terms & Conditions',
    title: 'Website Terms & Conditions',
    description: 'The terms that govern use of the Stride Physical Therapy, PLLC website.',
  },
  {
    key: 'noticeOfPrivacyPractices',
    path: '/notice-of-privacy-practices',
    label: 'Notice of Privacy Practices',
    title: 'Notice of Privacy Practices',
    description: 'How medical information about you may be used and disclosed by Stride Physical Therapy, PLLC, and how you can get access to it.',
  },
  {
    key: 'goodFaithEstimate',
    path: '/good-faith-estimate',
    label: 'Good Faith Estimate',
    title: 'Your Right to a Good Faith Estimate',
    description: 'If you are uninsured or paying without insurance, you have the right to a written Good Faith Estimate of expected charges.',
  },
];

export const ACCESSIBILITY_PATH = '/accessibility';

export const PRIVACY_POLICY_PATH = '/privacy-policy';
export const TERMS_PATH = '/terms';
export const NOTICE_OF_PRIVACY_PRACTICES_PATH = '/notice-of-privacy-practices';
export const GOOD_FAITH_ESTIMATE_PATH = '/good-faith-estimate';

export function legalPage(key: LegalDocumentKey): LegalPage {
  return LEGAL_PAGES.find((page) => page.key === key)!;
}

/** A document is a draft until its publication date is configured (src/config/publication.ts). */
export function isLegalDraft(key: LegalDocumentKey): boolean {
  return LEGAL_PUBLICATION_DATES[key] === null;
}

/** Published policy pages (indexable, in the sitemap) and drafts (noindex, not in the sitemap). */
export const PUBLISHED_LEGAL_PATHS = LEGAL_PAGES.filter((page) => !isLegalDraft(page.key)).map((page) => page.path);
export const DRAFT_LEGAL_PATHS = LEGAL_PAGES.filter((page) => isLegalDraft(page.key)).map((page) => page.path);
