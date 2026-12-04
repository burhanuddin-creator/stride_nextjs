import { site } from '../config/site';
import type { ConditionSlug } from './conditions';
import type { ServiceSlug } from './services';

// Page-specific editorial copy lives outside the imported client package. Short service and
// condition names still identify the same entries in navigation, breadcrumbs and appointment forms.
export const homePageCopy = {
  heading: 'Physical Therapy in Westmont, IL',
  absoluteTitle: 'Physical Therapy in Westmont, IL | Stride Physical Therapy & Wellness',
  description: 'Explore physical therapy at Stride in Westmont, IL. Find care for back pain, dizziness or sports injuries and learn what to expect at your first evaluation.',
};

export const contactPageCopy = {
  heading: 'Contact Stride Physical Therapy in Westmont',
  absoluteTitle: 'Contact & Directions in Westmont, IL | Stride Physical Therapy',
  description: `Call Stride at ${site.phone} or get directions to ${site.address.street} in Westmont, IL. Check clinic hours or request an evaluation.`,
};

export const backPainPageCopy = {
  heading: 'Physical Therapy for Back Pain and Sciatica in Westmont',
  absoluteTitle: 'Back Pain & Sciatica Physical Therapy in Westmont, IL | Stride',
  description: 'Does back or leg pain make sitting, lifting or walking difficult? Learn what a physical therapy evaluation for back pain and sciatica involves at Stride in Westmont.',
  appointmentAlt: 'Illustration of a patient on hands and knees extending one arm and the opposite leg beside a therapist.',
};

interface ServicePageCopy {
  heading: string;
  absoluteTitle: string;
  description: string;
  introduction: string;
  aboutAlt: string;
  concernsHeading: string;
  conditionLink?: { slug: ConditionSlug; label: string };
}

export const servicePageCopy: Partial<Record<ServiceSlug, ServicePageCopy>> = {
  'dry-needling': {
    heading: 'Dry Needling in Westmont, IL',
    absoluteTitle: 'Dry Needling in Westmont, IL | Stride Physical Therapy',
    description: 'Considering dry needling? Learn how Stride in Westmont assesses muscle pain, discusses your options and decides with you whether to include it in physical therapy.',
    introduction: 'Dry needling is an optional part of physical therapy for some types of muscle pain. Your therapist will discuss whether it fits your symptoms and goals.',
    aboutAlt: 'Illustration of a gloved therapist using a fine needle near the back of a patient’s shoulder.',
    concernsHeading: 'When might a therapist suggest dry needling?',
  },
  'vestibular-therapy': {
    heading: 'Vestibular Therapy in Westmont, IL',
    absoluteTitle: 'Vestibular Therapy in Westmont, IL | Stride Physical Therapy',
    description: 'Explore vestibular rehabilitation at Stride in Westmont. Learn what an evaluation for dizziness, vertigo or balance concerns involves and how to request a visit.',
    introduction: 'If turning in bed makes the room spin or walking leaves you feeling unsteady, a vestibular evaluation can help you understand your dizziness, vertigo or balance concerns.',
    aboutAlt: 'Illustration of a therapist holding a visual target in front of a seated patient during a vestibular exercise.',
    concernsHeading: 'Which symptoms can vestibular therapy address?',
    conditionLink: { slug: 'dizziness-vertigo', label: 'Learn about dizziness and vertigo' },
  },
};
