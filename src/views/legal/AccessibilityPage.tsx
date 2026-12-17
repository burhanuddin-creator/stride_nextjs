import Link from 'next/link';
import { addressLine } from '../../config/site';
import { TealHero } from '../../components/blocks/TealHero';
import { LegalBody } from '../../components/legal/LegalDocument';

/**
 * Accessibility. No accessibility statement was supplied with the policy documents, so this page carries the site's
 * existing wording unchanged (formerly the footer's Accessibility panel): a goal and an ongoing-testing note, not a
 * conformance claim. Replace it with approved wording when the clinic provides a statement.
 */
export default function AccessibilityPage() {
  return (
    <>
      <TealHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Accessibility' }]} title="Accessibility" documentWidth />
      <LegalBody>
        <h2>Our approach</h2>
        <p>
          This website is being built with the goal of meeting the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, including keyboard access,
          visible focus, text alternatives and support for reduced motion. Testing is ongoing.
        </p>
        <h2>Need help or found a problem?</h2>
        <p>
          If any part of this website is difficult to use, please let us know through the <Link href="/contact#request-form">contact form</Link> or visit us at{' '}
          {addressLine}, and we will help you.
        </p>
      </LegalBody>
    </>
  );
}
