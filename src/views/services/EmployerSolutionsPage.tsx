import { media } from '../../data/media';
import { PROGRAM_BY_SLUG } from '../../data/programs';
import { SERVICES_INDEX_HREF } from '../../data/services';
import { programContactHref } from '../../utils/links';
import { Band, CenteredCta, SectionIntro } from '../../components/blocks/Blocks';
import { DisclosureList } from '../../components/blocks/Disclosure';
import { TealHero } from '../../components/blocks/TealHero';
import { ButtonLink } from '../../components/ui/Button';
import { ProgramPhoto } from './ProgramPhoto';
import styles from './ProgramPage.module.css';

const program = PROGRAM_BY_SLUG['employer-solutions'];

/** Generated illustrations (scripts/build-program-images.mjs); alt text never presents the people as Stride staff or clients. */
const HERO_PHOTO = media('employer-ergonomic-guidance', 'A physical therapist leans over a desk to give an office worker guidance on his workstation set-up', '50% 35%');
const WELLNESS_PHOTO = media(
  'employer-workplace-wellness',
  'An instructor leads a group of office colleagues through a standing stretch during a workplace wellness session',
  '50% 30%',
);

/** Enquiries go to the Contact page's request form with Employer Solutions preselected as the service. */
const ENQUIRY_HREF = programContactHref('employer-solutions');
const CTA_LABEL = 'Discuss Your Workplace Needs';

const OFFERINGS = [
  {
    title: 'Ergonomic assessments',
    text: 'A look at how workstations and everyday tasks are set up, with practical guidance on posture, positioning and small adjustments.',
  },
  {
    title: 'Injury-prevention education',
    text: 'Clear movement guidance on lifting, sitting, standing and taking breaks, so your team understands how to look after their bodies at work.',
  },
  {
    title: 'Workplace wellness workshops',
    text: 'Interactive sessions on topics such as desk set-up, movement breaks and building healthier work habits.',
  },
  {
    title: 'Individual physical therapy support',
    text: 'Where an employee needs more than general guidance, physical therapy support can be offered based on their individual needs.',
  },
] as const;

const DELIVERY = [
  { label: 'Online', title: 'Virtual support', text: 'Virtual consultations, education and guided sessions that fit around your team’s schedule.' },
  { label: 'Hybrid', title: 'Virtual and in person', text: 'A combination of virtual support and scheduled in-person visits.' },
  { label: 'On-site', title: 'At your workplace', text: 'Workplace visits and group sessions tailored to your organization.' },
] as const;

const STEPS = [
  { title: 'Discuss your needs', text: 'We talk through your workforce, the work your team does and what you would like to achieve.' },
  { title: 'Assess the work', text: 'We look at the relevant work activities, workstations and physical requirements.' },
  { title: 'Agree on a plan', text: 'Together we agree on an appropriate program and the delivery format that suits you.' },
  { title: 'Deliver and review', text: 'We deliver the program and review progress with you along the way.' },
] as const;

const WHO_IT_HELPS = [
  'Office and hybrid teams who spend long hours at a desk or screen',
  'Teams whose work involves lifting, carrying, standing or repetitive tasks',
  'Employers who want to address physical concerns early rather than wait',
  'Organizations looking for practical wellness sessions their staff can use day to day',
] as const;

const BENEFITS = [
  'Practical, easy-to-apply guidance on workstation set-up and movement',
  'A clearer understanding of healthy work habits across your team',
  'An approachable way for employees to raise physical concerns early',
  'A format — online, hybrid or on-site — chosen around how your team works',
] as const;

const FAQS = [
  {
    question: 'Which delivery format should we choose?',
    answer:
      'That depends on how your team works. Online sessions suit remote or distributed teams, on-site visits suit hands-on assessment and group sessions, and hybrid combines both. We will talk through the options with you.',
  },
  {
    question: 'Is this the same as individual physical therapy?',
    answer:
      'Not exactly. Workshops and ergonomic guidance are general education for your team. If an employee needs individual care, physical therapy can be arranged based on their needs, starting with an evaluation.',
  },
  {
    question: 'Can the program be tailored to our workplace?',
    answer: 'Yes. Each program is agreed with you after we discuss your workforce needs and look at the relevant work activities.',
  },
  {
    question: 'How do we get started?',
    answer:
      'Send us an enquiry through our Contact page with a little about your organization and what you are looking for, and we will get back to you to arrange an initial conversation.',
  },
] as const;

/** /services/employer-solutions — workplace wellness and employer programs. */
export default function EmployerSolutionsPage() {
  return (
    <>
      <TealHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services', to: SERVICES_INDEX_HREF }, { label: program.name }]}
        title="Workplace Wellness & Employer Solutions in Westmont, IL"
        text="Practical support to help your team move comfortably, build healthier work habits, and address physical concerns early."
        actions={
          <>
            <ButtonLink to={ENQUIRY_HREF} variant="clay">
              {CTA_LABEL}
            </ButtonLink>
            <ButtonLink to={SERVICES_INDEX_HREF} variant="ghost" arrow={false}>
              Explore All Services
            </ButtonLink>
          </>
        }
        aside={<ProgramPhoto image={HERO_PHOTO} onDark priority sizes="(min-width: 1280px) 540px, (min-width: 900px) 44vw, 100vw" />}
        wideCopy
      />

      <Band labelledBy="employer-about">
        <div className="container">
          <div className={`prose ${styles.introText}`}>
            <h2 id="employer-about" className={styles.aboutTitle}>
              Movement support for the way your team works
            </h2>
            <p className={styles.aboutText}>
              Desk work, lifting, long hours on your feet: every job asks something different of the body. Stride works with employers to give
              teams practical, physical-therapy-informed guidance they can use day to day.
            </p>
            <p className={styles.aboutText}>
              Support is built around your workforce and can be delivered online, as a hybrid of virtual and in-person sessions, or on-site at
              your workplace.
            </p>
          </div>
        </div>
      </Band>

      <Band tone="subtle" labelledBy="employer-offer">
        <div className="container">
          <SectionIntro id="employer-offer" eyebrow="What we offer" title="Support for your workforce" />
          <ul className={styles.cards}>
            {OFFERINGS.map((item) => (
              <li key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band labelledBy="employer-delivery">
        <div className="container">
          <SectionIntro id="employer-delivery" eyebrow="Delivery options" title="Online, hybrid or on-site" intro="Choose the format that fits your team." />
          <ul className={`${styles.cards} ${styles.cardsThree} ${styles.subtleCards}`}>
            {DELIVERY.map((item) => (
              <li key={item.label} className={styles.card}>
                <span className={styles.cardLabel}>{item.label}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.afterNote}>On-site and hybrid arrangements are discussed and agreed with each employer.</p>
        </div>
      </Band>

      <Band tone="warm" labelledBy="employer-steps">
        <div className="container">
          <SectionIntro id="employer-steps" eyebrow="How it works" title="Four simple steps" />
          <div className={styles.feature}>
            <ProgramPhoto image={WELLNESS_PHOTO} sizes="(min-width: 1280px) 590px, (min-width: 900px) 46vw, 100vw" />
            <ol className={`${styles.steps} ${styles.featureSteps}`}>
              {STEPS.map((step, i) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepNumber} aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Band>

      <Band labelledBy="employer-who">
        <div className={`container ${styles.split}`}>
          <div>
            <h2 id="employer-who" className={styles.splitTitle}>
              Who it helps
            </h2>
            <ul className={styles.list}>
              {WHO_IT_HELPS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={styles.splitTitle}>What your team can expect</h2>
            <ul className={styles.list}>
              {BENEFITS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      <Band tone="warm" id="faq" labelledBy="employer-faq">
        <div className="container">
          <h2 id="employer-faq" className={styles.faqTitle}>
            Employer FAQs
          </h2>
          <DisclosureList items={FAQS.map((f) => ({ title: f.question, content: <p>{f.answer}</p> }))} />
        </div>
      </Band>

      <CenteredCta
        id="employer-cta"
        tone="sand"
        title="Let’s talk about your team"
        text="Tell us about your workplace and what you would like to achieve, and we will follow up to discuss the options."
        actions={
          <ButtonLink to={ENQUIRY_HREF} variant="clay">
            {CTA_LABEL}
          </ButtonLink>
        }
      />
    </>
  );
}
