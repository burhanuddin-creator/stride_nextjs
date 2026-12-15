import { media } from '../../data/media';
import { PROGRAM_BY_SLUG } from '../../data/programs';
import { SERVICES_INDEX_HREF, serviceHref } from '../../data/services';
import { programContactHref } from '../../utils/links';
import { Band, CenteredCta, NotePanel, SectionIntro } from '../../components/blocks/Blocks';
import { DisclosureList } from '../../components/blocks/Disclosure';
import { TealHero } from '../../components/blocks/TealHero';
import { ButtonLink } from '../../components/ui/Button';
import { TextLink } from '../../components/ui/TextLink';
import { ProgramPhoto } from './ProgramPhoto';
import styles from './ProgramPage.module.css';

const program = PROGRAM_BY_SLUG['womens-strength-training'];

/** Generated illustrations (scripts/build-program-images.mjs); alt text never presents the people as Stride staff or clients. */
const HERO_PHOTO = media(
  'womens-small-group-strength',
  'A coach kneels to encourage a small group of women exercising with dumbbells and resistance bands in a bright studio',
  '50% 45%',
);
const GUIDANCE_PHOTO = media(
  'womens-strength-guidance',
  'A coach gently guides a woman’s arm position as she and another woman hold dumbbells, both smiling',
  '50% 30%',
);
/** Contact form with Women’s Strength Training preselected as the service. */
const CONTACT_HREF = programContactHref('womens-strength-training');
const SCHEDULE_PRICING = 'Contact us for schedule and pricing.';

/** Approved program facts only: no times, durations, prices or instructor details. */
const FACTS = [
  { term: 'Who', detail: 'Women of all fitness levels' },
  { term: 'How often', detail: 'Two sessions per week' },
  { term: 'Group size', detail: 'Small groups of 5–6 women' },
  { term: 'Package', detail: 'Monthly package' },
] as const;

const WHO_FOR = [
  'Women who are unsure which exercises to do',
  'Women looking for accountability and guidance to keep going',
  'Beginners and women returning to exercise, as well as those who already train',
  'Anyone who would rather work out in a small, supportive group than on her own',
] as const;

const WHAT_TO_EXPECT = [
  {
    title: 'Guidance',
    text: 'Know what to do in each session instead of guessing, with support on how to move through your workout.',
  },
  {
    title: 'Accountability',
    text: 'Two set sessions a week and a group that expects you help turn good intentions into a routine.',
  },
  {
    title: 'A supportive group',
    text: 'Small groups of 5–6 women keep the atmosphere personal and encouraging, focused on strength, confidence and consistency.',
  },
] as const;

const FAQS = [
  {
    question: 'Is this physical therapy?',
    answer:
      'No. This is a fitness program, separate from physical therapy treatment. If you have pain, an injury or a medical condition you would like treated, please ask us about a physical therapy evaluation instead.',
  },
  {
    question: 'Do I need to be fit already?',
    answer: 'No. The program is designed for women of all fitness levels, including those who are unsure where to start.',
  },
  {
    question: 'How often do groups meet, and how big are they?',
    answer: 'Groups meet for two sessions per week, with 5–6 women in each group.',
  },
  {
    question: 'How much does it cost, and when are the sessions?',
    answer: `The program is offered as a monthly package. ${SCHEDULE_PRICING}`,
  },
] as const;

/** /services/womens-strength-training — small-group fitness program for women (not physical therapy). */
export default function WomensStrengthPage() {
  return (
    <>
      <TealHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services', to: SERVICES_INDEX_HREF }, { label: program.name }]}
        title="Small-Group Strength Training for Women in Westmont"
        tagline="Find Your Strength. Build Your Routine."
        text="A guided small-group fitness program for women of all fitness levels. Meet twice a week in groups of 5–6, with a monthly package designed to provide exercise guidance, accountability, and a supportive place to build consistency."
        actions={
          <>
            <ButtonLink to={CONTACT_HREF} variant="clay">
              Contact Stride
            </ButtonLink>
            <ButtonLink to={SERVICES_INDEX_HREF} variant="ghost" arrow={false}>
              Explore All Services
            </ButtonLink>
          </>
        }
        aside={<ProgramPhoto image={HERO_PHOTO} onDark priority sizes="(min-width: 1280px) 540px, (min-width: 900px) 44vw, 100vw" />}
        wideCopy
      />

      <Band labelledBy="strength-glance">
        <div className="container">
          <SectionIntro id="strength-glance" eyebrow="The program at a glance" title="Strength training, in good company" />
          <dl className={styles.facts}>
            {FACTS.map((fact) => (
              <div key={fact.term} className={styles.fact}>
                <dt>{fact.term}</dt>
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.factsNote}>{SCHEDULE_PRICING}</p>
        </div>
      </Band>

      <Band tone="subtle" labelledBy="strength-about">
        <div className="container">
          <div className={`prose ${styles.introText}`}>
            <h2 id="strength-about" className={styles.aboutTitle}>
              Who it’s for
            </h2>
            <p className={styles.aboutText}>
              Walking into a gym without a plan can be daunting. This program is for women who want to get stronger but are not sure which exercises
              to do, or who want guidance and accountability to keep showing up.
            </p>
            <ul className={`${styles.list} ${styles.listSpaced}`}>
              {WHO_FOR.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      <Band labelledBy="strength-expect">
        <div className="container">
          <SectionIntro
            id="strength-expect"
            eyebrow="What to expect"
            title="Building strength, confidence and consistency"
            intro="A supportive environment where the focus is on showing up, learning and getting stronger over time."
          />
          <div className={styles.feature}>
            <ProgramPhoto image={GUIDANCE_PHOTO} sizes="(min-width: 1280px) 590px, (min-width: 900px) 46vw, 100vw" />
            <ul className={`${styles.cards} ${styles.featureCards} ${styles.subtleCards}`}>
              {WHAT_TO_EXPECT.map((item) => (
                <li key={item.title} className={styles.card}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      <Band tone="warm" labelledBy="strength-faq">
        <div className={`container ${styles.split}`}>
          <div>
            <h2 id="strength-faq" className={styles.faqTitle}>
              Questions
            </h2>
            <DisclosureList items={FAQS.map((f) => ({ title: f.question, content: <p>{f.answer}</p> }))} />
          </div>
          <NotePanel eyebrow="Please note" title="A fitness program, not physical therapy">
            <p>
              Women’s Strength Training is a fitness program and is separate from physical therapy treatment. It is not designed to diagnose or
              treat medical conditions.
            </p>
            <p className={styles.noteFollow}>If you have pain or an injury, a physical therapy evaluation is the right place to start.</p>
            <TextLink to={serviceHref('physical-therapy')}>About physical therapy at Stride</TextLink>
          </NotePanel>
        </div>
      </Band>

      <CenteredCta
        id="strength-cta"
        tone="sand"
        title="Ready to find your strength?"
        text={SCHEDULE_PRICING}
        actions={
          <ButtonLink to={CONTACT_HREF} variant="clay">
            Contact Stride
          </ButtonLink>
        }
      />
    </>
  );
}
