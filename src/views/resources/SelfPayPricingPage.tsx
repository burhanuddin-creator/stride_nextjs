import { emailHref, phoneHref } from '../../config/site';
import { GOOD_FAITH_ESTIMATE_PATH } from '../../data/legalPages';
import { PATIENT_RESOURCES_HREF, resourceHref } from '../../data/resources';
import { Band } from '../../components/blocks/Blocks';
import { TealHero } from '../../components/blocks/TealHero';
import { ButtonAnchor, ButtonLink } from '../../components/ui/Button';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { ExpandDetailsForPrint } from '../../components/ui/ExpandDetailsForPrint';
import { TextLink } from '../../components/ui/TextLink';
import styles from './SelfPayPricing.module.css';

/** Good Faith Estimate request: the office inbox with the package's subject line. */
const ESTIMATE_REQUEST_HREF = `${emailHref}?subject=Good%20Faith%20Estimate%20Request`;
const CMS_ESTIMATE_HREF = 'https://www.cms.gov/nosurprises/consumers';

const PACKAGES = [
  { id: 'pricing-six-title', name: '6-Visit Package', total: '$780', perVisit: '$130' },
  { id: 'pricing-twelve-title', name: '12-Visit Package', total: '$1,500', perVisit: '$125' },
] as const;

/**
 * Self-Pay & Pricing (Self-Pay & Pricing developer package, source/page-fragment.html), rebuilt with the site's
 * shared components in the package's section order: teal hero → jump navigation → introduction → self-pay rates
 * (semantic table) → optional treatment packages and every limitation → insurance or self-pay → Good Faith Estimates →
 * practical details (Payment Information open; the others closed, each independent) → sand contact band. Wording,
 * prices and conditions are the package's, verbatim.
 *
 * Information only: this page sells nothing, takes no payment, verifies no insurance, generates no individual
 * estimate and books nothing. Its buttons call or email the office.
 */
export default function SelfPayPricingPage() {
  return (
    <>
      <TealHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Patient Resources', to: PATIENT_RESOURCES_HREF }, { label: 'Self-Pay & Pricing' }]}
        title="Self-Pay & Pricing"
        tagline={
          <>
            Quality Physical Therapy.
            <br />
            Transparent Pricing. Personalized Care.
          </>
        }
        text="Clear options to help you plan your care with confidence."
        actions={
          <>
            <ButtonLink to="#pricing-rates" variant="clay" arrow={false}>
              View Self-Pay Rates
            </ButtonLink>
            <ButtonLink to="#pricing-contact" variant="ghost" arrow={false}>
              Ask About Your Options
            </ButtonLink>
          </>
        }
      />

      <nav className={styles.jump} aria-label="On this page">
        <div className={`container ${styles.jumpInner}`}>
          <a href="#pricing-rates">Self-pay rates</a>
          <a href="#pricing-packages">Treatment packages</a>
          <a href="#pricing-options">Insurance or self-pay</a>
          <a href="#pricing-estimate">Good Faith Estimates</a>
          <a href="#pricing-details">Payment details</a>
        </div>
      </nav>

      <Band labelledBy="pricing-intro-title" className={styles.introBand}>
        <div className={`container ${styles.reading}`}>
          <Eyebrow>Care with clarity</Eyebrow>
          <h2 id="pricing-intro-title" className={styles.title}>
            Know your options.
            <br />
            Plan your next step.
          </h2>
          <p>
            At Stride Physical Therapy, we believe in making high-quality, personalized physical therapy accessible with clear and transparent pricing.
          </p>
          <p>
            Whether you are uninsured, have a high-deductible health plan, or prefer to pay privately rather than use your insurance (when permitted), we
            offer straightforward self-pay options so you can plan your care with confidence.
          </p>
          <p>
            Our focus is on individualized treatment and dedicated attention, helping you move better, feel stronger, and get back to the activities you
            enjoy.
          </p>
        </div>
      </Band>

      <Band tone="warm" id="pricing-rates" labelledBy="pricing-rates-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div>
              <Eyebrow>Straightforward visit pricing</Eyebrow>
              <h2 id="pricing-rates-title" className={styles.title}>
                Self-Pay Rates
              </h2>
            </div>
            <p>Your evaluation establishes the starting point. Follow-up visits build on your individualized plan.</p>
          </div>
          <table className={styles.rateTable}>
            <caption className="visually-hidden">Self-pay prices and what each routine physical therapy visit includes</caption>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  <span className={styles.rateName}>Initial Physical Therapy Evaluation</span>
                  <p>
                    Your initial evaluation includes a comprehensive assessment of your condition, movement, functional limitations, and personal goals, along
                    with an individualized plan of care.
                  </p>
                </th>
                <td>
                  <span className={styles.rateAmount}>$175</span>
                  <span className={styles.rateLabel}>Initial evaluation</span>
                </td>
              </tr>
              <tr>
                <th scope="row">
                  <span className={styles.rateName}>Follow-Up Physical Therapy Visit</span>
                  <p>
                    Each follow-up visit focuses on your individualized treatment plan, progression of exercises, hands-on care when appropriate, and
                    monitoring your progress.
                  </p>
                </th>
                <td>
                  <span className={styles.rateAmount}>$150</span>
                  <span className={styles.rateLabel}>Per follow-up visit</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Band>

      <Band id="pricing-packages" labelledBy="pricing-packages-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div>
              <Eyebrow>An optional way to plan ahead</Eyebrow>
              <h2 id="pricing-packages-title" className={styles.title}>
                Treatment Packages
              </h2>
            </div>
            <p>For eligible self-pay patients who prefer to purchase multiple follow-up visits upfront, Stride offers the following packages.</p>
          </div>
          <div className={styles.packageGrid}>
            {PACKAGES.map((pkg) => (
              <article key={pkg.id} className={styles.package} aria-labelledby={pkg.id}>
                <p className={styles.packageKicker}>Follow-up visits only</p>
                <h3 id={pkg.id} className={styles.packageName}>
                  {pkg.name}
                </h3>
                <p className={styles.packageTotal}>{pkg.total}</p>
                <p className={styles.perVisit}>
                  {pkg.perVisit} <span>per visit</span>
                </p>
                <p className={styles.packageNote}>Initial evaluation charged separately at $175.</p>
                <ButtonLink to="#pricing-contact" variant="outline" arrow={false} aria-label={`Ask About This Package: ${pkg.name}`}>
                  Ask About This Package
                </ButtonLink>
              </article>
            ))}
          </div>
          <aside className={styles.terms} aria-labelledby="pricing-package-terms-title">
            <h3 id="pricing-package-terms-title">Please note</h3>
            <ul className={`${styles.list} ${styles.termsList}`}>
              <li>Packages apply to follow-up visits only.</li>
              <li>The initial evaluation is always charged separately at $175.</li>
              <li>Packages are optional and are not required to receive treatment.</li>
              <li>Package purchases are subject to written purchase, expiration, cancellation, and refund terms.</li>
              <li>Package pricing cannot be combined with insurance billing or insurance benefits for the same services.</li>
              <li>Packages are available only when permitted by applicable insurance and government program requirements.</li>
            </ul>
          </aside>
        </div>
      </Band>

      <Band tone="warm" id="pricing-options" labelledBy="pricing-options-title">
        <div className="container">
          <div className={styles.wideHeading}>
            <Eyebrow>Choose with a clearer picture</Eyebrow>
            <h2 id="pricing-options-title" className={styles.title}>
              Insurance or Self-Pay:
              <br />
              Understanding Your Options
            </h2>
            <p>Stride Physical Therapy accepts insurance and also offers self-pay options.</p>
          </div>
          <div className={styles.comparison}>
            <article>
              <h3>Using Insurance</h3>
              <p>If you choose to use your insurance:</p>
              <ul className={styles.list}>
                <li>Our team can help verify your insurance benefits before your first appointment.</li>
                <li>Your financial responsibility may include a deductible, copayment, or coinsurance, depending on your individual plan.</li>
                <li>Insurance verification does not guarantee coverage or payment.</li>
                <li>Coverage, authorization, and payment are ultimately determined by your insurance plan.</li>
                <li>You may be responsible for charges not covered by your insurance, subject to applicable law and your plan requirements.</li>
              </ul>
            </article>
            <article>
              <h3>Choosing Self-Pay</h3>
              <p>If you are uninsured or prefer not to use your insurance:</p>
              <ul className={styles.list}>
                <li>You may request our self-pay rates when permitted by applicable law and your insurance agreement.</li>
                <li>Payment is your responsibility under the agreed-upon self-pay arrangement.</li>
                <li>We do not submit insurance claims for services intentionally received on a self-pay basis.</li>
                <li>Please inform our team before your appointment if you intend to use self-pay pricing.</li>
              </ul>
            </article>
          </div>
          <p className={styles.contractNote}>
            For patients with in-network insurance coverage, provider contract requirements may affect whether self-pay pricing is available for covered
            services. Please contact us before your appointment to discuss your options.
          </p>
          <TextLink to={resourceHref('insurance-payment')} className={styles.textLink}>
            Explore Insurance &amp; Payment
          </TextLink>
        </div>
      </Band>

      <Band id="pricing-estimate" labelledBy="pricing-estimate-title">
        <div className={`container ${styles.estimateLayout}`}>
          <div>
            <Eyebrow>Understand your expected costs</Eyebrow>
            <h2 id="pricing-estimate-title" className={styles.title}>
              Good Faith Estimates
            </h2>
            <p>
              Under the federal No Surprises Act, uninsured or self-pay patients have the right to receive a Good Faith Estimate explaining the expected cost
              of healthcare services.
            </p>
            <p>At Stride Physical Therapy:</p>
            <ul className={styles.list}>
              <li>You may request a Good Faith Estimate before scheduling or receiving services.</li>
              <li>We will provide an estimate within the timeframes required by federal law.</li>
              <li>The estimate outlines the expected charges for your planned services.</li>
              <li>
                If your final bill from Stride Physical Therapy is at least $400 more than your Good Faith Estimate, you may have the right to dispute the bill
                through the federal Patient-Provider Dispute Resolution process.
              </li>
            </ul>
            <p className={styles.small}>
              For additional information about your rights, visit the{' '}
              <a href={CMS_ESTIMATE_HREF} target="_blank" rel="noopener noreferrer">
                CMS Good Faith Estimate resource
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              .
            </p>
            <TextLink to={GOOD_FAITH_ESTIMATE_PATH} className={styles.textLink}>
              Your Right to a Good Faith Estimate
            </TextLink>
          </div>
          <aside className={styles.estimateNote} aria-labelledby="pricing-estimate-request-title">
            <h3 id="pricing-estimate-request-title">Request an estimate</h3>
            <p>
              Contact us at <a href={phoneHref}>630-828-3322</a> or <a href={emailHref}>info@stridephysical.com</a>.
            </p>
            <ButtonAnchor href={ESTIMATE_REQUEST_HREF} newTab={false} arrow={false} fullWidth>
              Request a Good Faith Estimate
            </ButtonAnchor>
          </aside>
        </div>
      </Band>

      <Band tone="subtle" id="pricing-details" labelledBy="pricing-details-title">
        <div className={`container ${styles.detailsLayout}`}>
          <div>
            <Eyebrow>A few practical details</Eyebrow>
            <h2 id="pricing-details-title" className={styles.title}>
              Know before you begin.
            </h2>
            <p>Review payment information, government-plan requirements, and additional pricing details.</p>
            <p className={styles.callout}>
              Have Medicare, Medicaid, or another government-sponsored health plan? Please contact our office before selecting a self-pay option.
            </p>
          </div>
          <div className={styles.policyList}>
            <details className={styles.policy} open>
              <summary>
                <span>Payment Information</span>
                <span className={styles.plus} aria-hidden="true" />
              </summary>
              <div className={styles.answer}>
                <ul className={styles.list}>
                  <li>Payment is due at the time of service unless other arrangements have been made in advance.</li>
                  <li>
                    We accept all major credit and debit cards, including HSA and FSA cards for eligible physical therapy services, as well as ACH bank
                    transfers, Apple Pay, and Google Pay.
                  </li>
                  <li>Treatment packages must be paid for before package visits are used.</li>
                  <li>Receipts are available for payments made.</li>
                  <li>Itemized receipts can be requested for your records.</li>
                </ul>
              </div>
            </details>
            <details className={styles.policy}>
              <summary>
                <span>Important Information for Medicare and Medicaid Patients</span>
                <span className={styles.plus} aria-hidden="true" />
              </summary>
              <div className={styles.answer}>
                <p>Medicare, Medicaid, and other government-sponsored health plans have specific billing and payment requirements.</p>
                <p>
                  Patients with these types of coverage should contact our office before selecting a self-pay option. Self-pay packages and private payment
                  arrangements are subject to applicable federal and state program requirements.
                </p>
                <p>
                  Medicare-covered physical therapy services provided by Medicare-enrolled physical therapists must follow applicable Medicare billing
                  requirements. Private payment arrangements cannot be used to bypass required Medicare billing.
                </p>
              </div>
            </details>
            <details className={styles.policy}>
              <summary>
                <span>Additional Pricing Information</span>
                <span className={styles.plus} aria-hidden="true" />
              </summary>
              <div className={styles.answer}>
                <p>The fees listed represent Stride Physical Therapy&apos;s usual and customary charges for the routine services described.</p>
                <p>
                  Fees may be adjusted due to complications, additional services, or unforeseen circumstances. Any anticipated changes in charges will be
                  discussed with you before proceeding whenever reasonably possible.
                </p>
                <p>
                  Treatment recommendations, visit frequency, and duration are based on your individual evaluation and clinical needs. Purchasing a treatment
                  package does not guarantee a particular treatment outcome or a predetermined number of visits.
                </p>
              </div>
            </details>
          </div>
        </div>
      </Band>

      <Band tone="sand" id="pricing-contact" labelledBy="pricing-contact-title" className={styles.contactBand}>
        <div className={`container ${styles.contact}`}>
          <Eyebrow>We’re happy to help</Eyebrow>
          <h2 id="pricing-contact-title" className={styles.title}>
            Have Questions About Self-Pay or Insurance?
          </h2>
          <p>We are happy to help you understand your options and find the payment arrangement appropriate for your situation.</p>
          <div className={styles.contactActions}>
            <ButtonAnchor href={phoneHref} newTab={false} arrow={false}>
              Call 630-828-3322
            </ButtonAnchor>
            <ButtonAnchor href={emailHref} newTab={false} arrow={false} variant="outline">
              Email Our Team
            </ButtonAnchor>
          </div>
        </div>
      </Band>

      <ExpandDetailsForPrint />
    </>
  );
}
