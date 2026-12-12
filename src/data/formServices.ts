/**
 * Choices for the contact form's "Specific service (optional)" field: the twelve clinical services plus the two
 * programs (Employer Solutions, Women’s Strength Training). Every slug here must also be in the backend allowlist
 * (backend StoreAppointmentRequest::SERVICE_SLUGS and AppointmentLabels::SERVICES), or the API rejects it with a 422.
 */
import { PROGRAMS, PROGRAM_SLUGS } from './programs';
import { SERVICES, SERVICE_SLUGS } from './services';

export const FORM_SERVICE_SLUGS = [...SERVICE_SLUGS, ...PROGRAM_SLUGS] as const;

export type FormServiceSlug = (typeof FORM_SERVICE_SLUGS)[number];

export const FORM_SERVICE_OPTIONS: readonly { slug: FormServiceSlug; label: string }[] = [
  ...SERVICES.map((s) => ({ slug: s.slug, label: s.fullName ? `${s.name} (${s.fullName})` : s.name })),
  ...PROGRAMS.map((p) => ({ slug: p.slug, label: p.name })),
];

export function isFormServiceSlug(value: string | null | undefined): value is FormServiceSlug {
  return !!value && (FORM_SERVICE_SLUGS as readonly string[]).includes(value);
}
