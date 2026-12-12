/**
 * Programs listed with the services (Services page, Services navigation, sitemap) that are NOT clinical services:
 * Employer Solutions and Women's Strength Training. They live apart from ./services.ts on purpose — that list must
 * match the backend Service enum (the contact form sends its slugs to the API), and these pages never preselect a
 * service on the form. Each has its own static route under src/app/services/<slug>/.
 *
 * Plain data only (type-only imports): src/data/sitemap.ts and src/proxy.ts import it.
 */
import type { MediaId } from './media';
import type { PageMeta } from '../seo/head';

export const PROGRAM_SLUGS = ['employer-solutions', 'womens-strength-training'] as const;

export type ProgramSlug = (typeof PROGRAM_SLUGS)[number];

export interface ProgramInfo {
  slug: ProgramSlug;
  /** Navigation and listing name. */
  name: string;
  /** One sentence for the Services listing row. */
  summary: string;
  /** Existing illustration used on the listing row and the page (no program-specific photography exists). */
  image: MediaId;
  imageAlt: string;
  meta: PageMeta;
}

export const PROGRAMS: readonly ProgramInfo[] = [
  {
    slug: 'employer-solutions',
    name: 'Employer Solutions',
    summary: 'Ergonomic guidance, injury-prevention education and workplace wellness workshops — online, hybrid or on-site.',
    image: 'movement-analysis-clinic-v2',
    imageAlt: 'Illustration of a physical therapist coaching a woman on how to lift a box from the floor',
    meta: {
      absoluteTitle: 'Employer Solutions & Workplace Wellness | Stride Physical Therapy',
      description:
        'Ergonomic assessments, injury-prevention education and workplace wellness workshops from Stride Physical Therapy in Westmont, IL — delivered online, hybrid or on-site.',
    },
  },
  {
    slug: 'womens-strength-training',
    name: 'Women’s Strength Training',
    summary: 'A guided small-group fitness program for women of all fitness levels: twice a week, in groups of 5–6.',
    image: 'services-overview',
    imageAlt: 'Illustration of a bright studio space with resistance bands, an exercise ball and a floor mat',
    meta: {
      absoluteTitle: 'Small-Group Strength Training for Women in Westmont | Stride',
      description:
        'A guided small-group fitness program for women of all fitness levels in Westmont, IL: two sessions a week, groups of 5–6, monthly package. Contact us for schedule and pricing.',
    },
  },
];

export const PROGRAM_BY_SLUG: Readonly<Record<ProgramSlug, ProgramInfo>> = Object.fromEntries(PROGRAMS.map((p) => [p.slug, p])) as Record<
  ProgramSlug,
  ProgramInfo
>;

export function programHref(slug: ProgramSlug): string {
  return `/services/${slug}`;
}

export function isProgramSlug(slug: string): slug is ProgramSlug {
  return (PROGRAM_SLUGS as readonly string[]).includes(slug);
}
