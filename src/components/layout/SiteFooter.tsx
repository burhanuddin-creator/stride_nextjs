import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { addressCityLine, emailHref, faxDisplay, phoneDisplay, phoneHref, site } from '../../config/site';
import { footerExploreLinks } from '../../data/navigation';
import { ACCESSIBILITY_PATH, LEGAL_PAGES } from '../../data/legalPages';
import logoLight from '../../assets/brand/logo-lockup-light.webp';
import styles from './SiteFooter.module.css';

const LEGAL_LINKS = [...LEGAL_PAGES.map((page) => ({ label: page.label, to: page.path })), { label: 'Accessibility', to: ACCESSIBILITY_PATH }];

/**
 * The current year for the copyright line. Cached (part of the static page) and refreshed daily, so it rolls over
 * on its own after New Year without a rebuild; a bare `new Date()` would break prerendering under cacheComponents.
 */
async function CopyrightYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

/**
 * One footer on every page. Four columns on wide screens — brand, Contact & Hours, Explore, Areas We Serve — two on
 * tablets and one on phones (in that order), then the policy links and the photography disclosure and copyright.
 */
export function SiteFooter() {
  return (
    <footer className={styles.footer} data-surface="dark" data-print-hidden="">
      <div className={`container ${styles.inner}`}>
        <div className={styles.columns}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>
              <img loading="lazy" src={logoLight.src} alt="Stride Physical Therapy — Home" width={758} height={240} />
            </Link>
            <p className={styles.legalName}>{site.legalName}</p>
          </div>

          <section className={styles.column} aria-labelledby="footer-contact-title">
            <h2 id="footer-contact-title" className={styles.heading}>
              Contact &amp; Hours
            </h2>
            <address className={styles.contact}>
              <span>{site.address.street}</span>
              <span>{addressCityLine}</span>
              <a href={phoneHref} className={styles.contactLink}>
                {phoneDisplay}
              </a>
              <span>{faxDisplay}</span>
              <a href={emailHref} className={styles.contactLink}>
                {site.email}
              </a>
            </address>
            <dl className={styles.hours} aria-label="Hours">
              {site.hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.short}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </section>

          <nav className={styles.column} aria-labelledby="footer-explore-title">
            <h2 id="footer-explore-title" className={styles.heading}>
              Explore
            </h2>
            <ul className={styles.linkList}>
              {footerExploreLinks.map((link) => (
                <li key={link.to}>
                  <Link href={link.to} className={styles.footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Communities patients come from — one clinic, in Westmont; no location pages. */}
          <section className={styles.column} aria-labelledby="footer-areas-title">
            <h2 id="footer-areas-title" className={styles.heading}>
              Areas We Serve
            </h2>
            <p className={styles.areasIntro}>Serving {site.address.city} and nearby communities.</p>
            <ul className={styles.areasList}>
              {site.areasServed.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </section>
        </div>

        <nav className={styles.legal} aria-label="Legal">
          <ul className={styles.legalList}>
            {LEGAL_LINKS.map((link) => (
              <li key={link.to}>
                <Link href={link.to} className={styles.footerLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.bottom}>
          <p className={styles.provenance}>
            Illustrative photography: clinic and everyday scenes are illustrations, not photographs of Stride staff, patients, or the clinic.
          </p>
          <p className={styles.copyright}>
            © <CopyrightYear /> {site.legalName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
