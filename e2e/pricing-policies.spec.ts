import { expect, test, type Page } from '@playwright/test';

/**
 * Self-Pay & Pricing (/patient-resources/self-pay-pricing) and the policy pages (/privacy-policy, /terms,
 * /notice-of-privacy-practices, /good-faith-estimate, /accessibility). Read-only checks: no form is submitted.
 */

const PRICING = '/patient-resources/self-pay-pricing';
const POLICY_PAGES = [
  { path: '/privacy-policy', h1: 'Privacy Policy' },
  { path: '/terms', h1: 'Website Terms & Conditions' },
  { path: '/notice-of-privacy-practices', h1: 'Notice of Privacy Practices' },
  { path: '/good-faith-estimate', h1: 'Your Right to a Good Faith Estimate' },
];
const ALL_NEW = [PRICING, ...POLICY_PAGES.map((p) => p.path), '/accessibility'];
const RESOURCE_ORDER = ['Your First Visit', 'Insurance & Payment', 'Self-Pay & Pricing', 'Direct Access', 'Patient FAQs', 'Patient Education'];

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || el.closest('svg[aria-hidden="true"]')) return false;
        return r.right > width + 1 || r.left < -1;
      })
      .map((el) => `${el.tagName}.${el.className}`);
  });
}

// ---------------------------------------------------------------- Navigation

test('Patient Resources menu lists Self-Pay & Pricing between Insurance & Payment and Direct Access', async ({ page }, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Menu' }).click();
    const nav = page.getByRole('navigation', { name: 'Main (mobile)' });
    await nav.getByRole('button', { name: 'Patient Resources submenu' }).click();
    const list = nav.locator('li', { has: page.getByRole('link', { name: 'Patient Resources', exact: true }) }).getByRole('list');
    await expect(list.getByRole('link')).toHaveText(RESOURCE_ORDER);
  } else {
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('button', { name: 'Patient Resources submenu' }).click();
    const items = nav.locator('[data-dropdown-link]:visible');
    await expect(items).toHaveText(RESOURCE_ORDER);
    await items.filter({ hasText: 'Self-Pay & Pricing' }).click();
    await expect(page).toHaveURL(PRICING);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Self-Pay & Pricing');
  }
});

test('the Patient Resources directory and Insurance & Payment link to Self-Pay & Pricing', async ({ page }) => {
  await page.goto('/patient-resources');
  await expect(page.locator('main').getByRole('link', { name: 'Self-Pay & Pricing', exact: true })).toHaveAttribute('href', PRICING);
  await page.goto('/patient-resources/insurance-payment');
  await expect(page.getByRole('link', { name: 'View Self-Pay Rates & Packages' })).toHaveAttribute('href', PRICING);
  await expect(page.locator('main').getByRole('link', { name: 'Your Right to a Good Faith Estimate' })).toHaveAttribute('href', '/good-faith-estimate');
});

test('footer links every policy page; forms open the Privacy Policy in a new tab', async ({ page }) => {
  await page.goto('/contact');
  const footer = page.getByRole('contentinfo');
  for (const [name, href] of [
    ['Privacy Policy', '/privacy-policy'],
    ['Terms & Conditions', '/terms'],
    ['Notice of Privacy Practices', '/notice-of-privacy-practices'],
    ['Good Faith Estimate', '/good-faith-estimate'],
    ['Accessibility', '/accessibility'],
  ]) {
    await expect(footer.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
  await expect(footer.getByRole('button')).toHaveCount(0); // no pop-up panels left
  const privacy = page.locator('main').getByRole('link', { name: /^Privacy Policy/ });
  await expect(privacy).toHaveAttribute('href', '/privacy-policy');
  await expect(privacy).toHaveAttribute('target', '_blank');
});

// ---------------------------------------------------------------- Self-Pay & Pricing content

test('pricing: exact rates, packages and every condition', async ({ page }) => {
  await page.goto(PRICING);
  const main = page.locator('main');

  const table = main.getByRole('table', { name: 'Self-pay prices and what each routine physical therapy visit includes' });
  await expect(table.getByRole('columnheader')).toHaveText(['Service', 'Price']);
  await expect(table.getByRole('row', { name: /Initial Physical Therapy Evaluation/ })).toContainText('$175');
  await expect(table.getByRole('row', { name: /Initial Physical Therapy Evaluation/ })).toContainText('Initial evaluation');
  await expect(table.getByRole('row', { name: /Follow-Up Physical Therapy Visit/ })).toContainText('$150');
  await expect(table.getByRole('row', { name: /Follow-Up Physical Therapy Visit/ })).toContainText('Per follow-up visit');

  for (const [name, total, perVisit] of [
    ['6-Visit Package', '$780', '$130 per visit'],
    ['12-Visit Package', '$1,500', '$125 per visit'],
  ]) {
    const card = main.getByRole('article', { name });
    await expect(card).toContainText('Follow-up visits only');
    await expect(card).toContainText(total);
    await expect(card).toContainText(perVisit);
    await expect(card).toContainText('Initial evaluation charged separately at $175.');
    await expect(card.getByRole('link', { name: `Ask About This Package: ${name}` })).toHaveAttribute('href', '#pricing-contact');
  }

  const terms = main.getByRole('complementary', { name: 'Please note' }).getByRole('listitem');
  await expect(terms).toHaveText([
    'Packages apply to follow-up visits only.',
    'The initial evaluation is always charged separately at $175.',
    'Packages are optional and are not required to receive treatment.',
    'Package purchases are subject to written purchase, expiration, cancellation, and refund terms.',
    'Package pricing cannot be combined with insurance billing or insurance benefits for the same services.',
    'Packages are available only when permitted by applicable insurance and government program requirements.',
  ]);

  for (const text of [
    'Insurance verification does not guarantee coverage or payment.',
    'We do not submit insurance claims for services intentionally received on a self-pay basis.',
    'provider contract requirements may affect whether self-pay pricing is available for covered services.',
    'If your final bill from Stride Physical Therapy is at least $400 more than your Good Faith Estimate',
    'Have Medicare, Medicaid, or another government-sponsored health plan? Please contact our office before selecting a self-pay option.',
    'Private payment arrangements cannot be used to bypass required Medicare billing.',
    'ACH bank transfers, Apple Pay, and Google Pay.',
    'Purchasing a treatment package does not guarantee a particular treatment outcome or a predetermined number of visits.',
  ]) {
    await expect(main).toContainText(text);
  }

  // Information only: no payment, checkout or booking controls on the page.
  await expect(main.locator('form, input, select, textarea')).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
});

test('pricing: every link goes to its real destination', async ({ page }) => {
  await page.goto(PRICING);
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'Call 630-828-3322' })).toHaveAttribute('href', 'tel:+16308283322');
  await expect(main.getByRole('link', { name: 'Email Our Team' })).toHaveAttribute('href', 'mailto:info@stridephysical.com');
  await expect(main.getByRole('link', { name: 'Request a Good Faith Estimate' })).toHaveAttribute(
    'href',
    'mailto:info@stridephysical.com?subject=Good%20Faith%20Estimate%20Request',
  );
  await expect(main.getByRole('link', { name: '630-828-3322', exact: true })).toHaveAttribute('href', 'tel:+16308283322');
  await expect(main.getByRole('link', { name: 'info@stridephysical.com', exact: true })).toHaveAttribute('href', 'mailto:info@stridephysical.com');
  const cms = main.getByRole('link', { name: /CMS Good Faith Estimate resource/ });
  await expect(cms).toHaveAttribute('href', 'https://www.cms.gov/nosurprises/consumers');
  await expect(cms).toHaveAttribute('target', '_blank');
  await expect(main.getByRole('link', { name: 'Explore Insurance & Payment' })).toHaveAttribute('href', '/patient-resources/insurance-payment');
  await expect(main.getByRole('link', { name: 'Your Right to a Good Faith Estimate' })).toHaveAttribute('href', '/good-faith-estimate');
  await expect(main.getByRole('link', { name: 'View Self-Pay Rates' })).toHaveAttribute('href', '#pricing-rates');
  await expect(main.getByRole('link', { name: 'Ask About Your Options' })).toHaveAttribute('href', '#pricing-contact');

  const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
  expect(hrefs.filter((h) => h.includes('#resource/'))).toEqual([]);
  // Every same-page anchor has a target.
  for (const id of hrefs.filter((h) => h.startsWith('#')).map((h) => h.slice(1))) {
    await expect(page.locator(`[id="${id}"]`), id).toHaveCount(1);
  }
});

test('pricing: jump links land below the sticky header', async ({ page }) => {
  await page.goto(PRICING);
  const jump = page.getByRole('navigation', { name: 'On this page' });
  await expect(jump.getByRole('link')).toHaveText(['Self-pay rates', 'Treatment packages', 'Insurance or self-pay', 'Good Faith Estimates', 'Payment details']);
  for (const [name, title] of [
    ['Treatment packages', 'Treatment Packages'],
    ['Good Faith Estimates', 'Good Faith Estimates'],
    ['Payment details', 'Know before you begin.'],
    ['Self-pay rates', 'Self-Pay Rates'],
  ]) {
    await jump.getByRole('link', { name }).click();
    const heading = page.getByRole('heading', { level: 2, name: title });
    await expect
      .poll(async () => {
        const headerBottom = await page.locator('[data-site-header]').evaluate((el) => el.getBoundingClientRect().bottom);
        const top = (await heading.boundingBox())!.y;
        return top >= headerBottom && top < headerBottom + 400;
      }, { message: name })
      .toBe(true);
  }
});

test('pricing: details open independently by pointer and keyboard, with visible focus', async ({ page }) => {
  await page.goto(PRICING);
  const payment = page.locator('details', { hasText: 'Payment Information' });
  const medicare = page.locator('details', { hasText: 'Important Information for Medicare and Medicaid Patients' });
  const additional = page.locator('details', { hasText: 'Additional Pricing Information' });
  await expect(payment).toHaveAttribute('open', '');
  await expect(medicare).not.toHaveAttribute('open');
  await expect(additional).not.toHaveAttribute('open');
  await expect(payment.getByText('Payment is due at the time of service')).toBeVisible();

  await medicare.locator('summary').click();
  await expect(medicare).toHaveAttribute('open', '');
  await expect(payment).toHaveAttribute('open', ''); // independent, not an accordion

  // Keyboard: Tab from the Medicare summary (its open content has no links) reaches the next summary, with a focus ring.
  const summary = additional.locator('summary');
  await medicare.locator('summary').focus();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  expect(await summary.evaluate((el) => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(additional).toHaveAttribute('open', '');
  await expect(additional.getByText('usual and customary charges')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(additional).not.toHaveAttribute('open');
});

// ---------------------------------------------------------------- Policy pages

for (const doc of POLICY_PAGES) {
  test(`${doc.path}: one H1, dated December 17, 2026, no draft notice or raw tokens, indexable, working links`, async ({ page }) => {
    await page.goto(doc.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(doc.h1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText('Draft for review');
    await expect(page.locator('main')).not.toContainText('pending');
    await expect(page.locator('body')).not.toContainText('{{');
    const dates = page.locator('main article time[datetime="2026-12-17"]');
    expect(await dates.count()).toBeGreaterThanOrEqual(1);
    for (const date of await dates.all()) await expect(date).toHaveText('December 17, 2026');
    const robots = await page.evaluate(() => document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '');
    expect(robots).not.toMatch(/noindex/);
    await expect(page.locator('header[data-site-header]')).toHaveCount(1);
    await expect(page.locator('footer')).toHaveCount(1);
    // No heading level is skipped.
    const levels = await page.locator('main :is(h1, h2, h3, h4)').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    levels.forEach((level, i) => i > 0 && expect(level - levels[i - 1], `${doc.path} heading ${i}`).toBeLessThanOrEqual(1));
    // Policy text stays left-aligned.
    expect(await page.locator('main article p').first().evaluate((p) => getComputedStyle(p).textAlign)).toMatch(/start|left/);
    // Internal links resolve.
    const internal = await page.locator('main article a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
    for (const href of internal) expect((await page.request.get(href)).status(), href).toBe(200);
  });
}

test('policy documents link to the right contacts and agencies', async ({ page }) => {
  await page.goto('/good-faith-estimate');
  const gfe = page.locator('main article');
  await expect(gfe.locator('a[href="https://www.cms.gov/medical-bill-rights/help/dispute-a-bill"]')).toHaveCount(1);
  await expect(gfe.locator('a[href="https://www.cms.gov/nosurprises/consumers"]')).toHaveCount(1);
  await expect(gfe.locator('a[href="tel:+18009853059"]')).toHaveCount(1);
  await expect(gfe.locator('a[href="https://www.cms.gov/nosurprises/consumers"]')).toHaveAttribute('target', '_blank');

  await page.goto('/notice-of-privacy-practices');
  const npp = page.locator('main article');
  await expect(npp.locator('a[href="https://ocrportal.hhs.gov/ocr/smartscreen/main.jsf"]')).toHaveCount(1);
  await expect(npp.locator('a[href="https://www.hhs.gov/hipaa/for-individuals/index.html"]')).toHaveCount(1);

  await page.goto('/privacy-policy');
  const privacy = page.locator('main article');
  await expect(privacy.locator('a[href="/notice-of-privacy-practices"]').first()).toBeVisible();
  await expect(privacy.locator('a[href^="tel:"]').first()).toHaveAttribute('href', 'tel:+16308283322');
  await expect(privacy.locator('a[href^="mailto:"]').first()).toHaveAttribute('href', 'mailto:info@stridephysical.com');
});

test('/accessibility keeps the existing statement and contact route (no conformance claim)', async ({ page }) => {
  await page.goto('/accessibility');
  const main = page.locator('main');
  await expect(main).toContainText('Testing is ongoing.');
  await expect(main).not.toContainText(/fully conform|is compliant|certif/i);
  await expect(main.getByRole('link', { name: 'contact form' })).toHaveAttribute('href', '/contact#request-form');
});

// ---------------------------------------------------------------- Layout, print, no-JS

test('new pages fit 375px, 768px and desktop widths without horizontal overflow', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'widths set explicitly');
  test.setTimeout(120_000);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ALL_NEW) {
      await page.goto(path);
      expect(await horizontalOverflow(page), `${path} @ ${width}`).toEqual([]);
    }
  }
  // Prices stay on one line at the narrowest width.
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(PRICING);
  for (const price of ['$175', '$150', '$780', '$1,500']) {
    const box = (await page.locator('main').getByText(price, { exact: true }).first().boundingBox())!;
    expect(box.height, price).toBeLessThan(80);
  }
});

test('print: content only, every pricing detail expanded, policy dates included', async ({ page }) => {
  await page.goto(PRICING);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-site-header]')).toBeHidden();
  await expect(page.getByRole('contentinfo')).toBeHidden();
  await expect(page.locator('[data-mobile-action-bar]')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Self-Pay & Pricing' })).toBeVisible();
  await expect(page.getByText('Private payment arrangements cannot be used to bypass required Medicare billing.')).toBeVisible();
  await expect(page.getByText('usual and customary charges')).toBeVisible();
  await expect(page.getByText('$1,500')).toBeVisible();

  await page.goto('/privacy-policy');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-site-header]')).toBeHidden();
  await expect(page.locator('main article')).toContainText('Effective Date: December 17, 2026');
  await expect(page.locator('main article')).toContainText('Last Updated: December 17, 2026');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(0, 0, 0)');
  // Printable width: title and text share the page's left edge.
  const h1x = (await page.getByRole('heading', { level: 1 }).boundingBox())!.x;
  const articleBox = (await page.locator('main article').boundingBox())!;
  expect(Math.abs(h1x - articleBox.x)).toBeLessThan(2);
  expect(articleBox.width).toBeGreaterThan(page.viewportSize()!.width - 40);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('pricing and policy content is in the initial HTML and readable', async ({ page }) => {
    await page.goto(PRICING);
    await expect(page.getByRole('heading', { level: 1, name: 'Self-Pay & Pricing' })).toBeVisible();
    await expect(page.getByText('$780')).toBeVisible();
    await expect(page.getByText('Payment is due at the time of service')).toBeVisible();
    await expect(page.locator('summary', { hasText: 'Additional Pricing Information' })).toBeVisible();
    await page.locator('summary', { hasText: 'Additional Pricing Information' }).click();
    await expect(page.getByText('usual and customary charges')).toBeVisible();
    for (const doc of POLICY_PAGES) {
      await page.goto(doc.path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(doc.h1);
      await expect(page.locator('main article h2').first()).toBeVisible();
    }
  });
});

// ---------------------------------------------------------------- Footer and document layout

test('footer: brand, Contact & Hours, Explore and Areas We Serve columns, legal row, copyright', async ({ page }) => {
  await page.goto('/about');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Stride Physical Therapy, PLLC');
  await expect(footer.getByRole('heading', { level: 2 })).toHaveText(['Contact & Hours', 'Explore', 'Areas We Serve']);
  await expect(footer.getByRole('link', { name: /\(630\) 828-3322/ })).toHaveAttribute('href', 'tel:+16308283322');
  await expect(footer.getByRole('link', { name: 'info@stridephysical.com' })).toHaveAttribute('href', 'mailto:info@stridephysical.com');
  await expect(footer).toContainText('Fax: (630) 763-1486');
  for (const [day, time] of [['Mon–Fri', '7:00 am–7:00 pm'], ['Sat', 'By appointment only'], ['Sun', 'Closed']]) {
    await expect(footer.locator('dl > div', { hasText: day })).toContainText(time);
  }
  const explore = footer.getByRole('navigation', { name: 'Explore' }).getByRole('link');
  await expect(explore).toHaveText(['Services', 'Our Story', 'Meet Dr. Arva Gadly', 'Your First Visit', 'Insurance & Payment', 'Self-Pay & Pricing', 'Contact']);
  const hrefs = await explore.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['/services', '/about', '/about/meet-dr-gadly', '/patient-resources/first-visit', '/patient-resources/insurance-payment', '/patient-resources/self-pay-pricing', '/contact']);
  await expect(footer.getByRole('navigation', { name: 'Legal' }).getByRole('link')).toHaveText([
    'Privacy Policy',
    'Terms & Conditions',
    'Notice of Privacy Practices',
    'Good Faith Estimate',
    'Accessibility',
  ]);
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Stride Physical Therapy, PLLC. All rights reserved.`);
  await expect(footer).toContainText('Illustrative photography:');
  await expect(footer).not.toContainText('Design and Developed');
  await expect(footer).not.toContainText('·');
  for (const href of hrefs) expect((await page.request.get(href!)).status(), href!).toBe(200);
});

test('footer layout: four aligned columns on desktop, two on tablet, stacked in order on phones', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'widths set explicitly');
  const footer = page.getByRole('contentinfo');
  const tops = async () => {
    const brand = (await footer.getByRole('link', { name: 'Stride Physical Therapy — Home' }).boundingBox())!;
    const headings = await footer.getByRole('heading', { level: 2 }).evaluateAll((hs) => hs.map((h) => h.getBoundingClientRect()));
    return { brand, headings };
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  let t = await tops();
  expect(t.brand.width).toBeGreaterThan(150); // logo rendered at its natural aspect ratio
  expect(t.brand.width / t.brand.height).toBeGreaterThan(3);
  expect(new Set(t.headings.map((h) => Math.round(h.top))).size).toBe(1); // headings share one top line
  expect(Math.abs(t.brand.y - t.headings[0].top)).toBeLessThan(8);
  const xs = t.headings.map((h) => h.left);
  expect(xs[0]).toBeGreaterThan(t.brand.x + 100);
  expect(xs[1]).toBeGreaterThan(xs[0] + 150);
  expect(xs[2]).toBeGreaterThan(xs[1] + 150);
  // Footer content shares the main container's left edge.
  const container = await page.locator('main .container').first().evaluate((el) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft));
  expect(Math.abs(t.brand.x - container)).toBeLessThan(2);

  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto('/about');
  t = await tops();
  expect(Math.abs(t.brand.y - t.headings[0].top)).toBeLessThan(8); // brand | contact
  expect(Math.round(t.headings[1].top)).toBe(Math.round(t.headings[2].top)); // explore | areas
  expect(t.headings[1].top).toBeGreaterThan(t.headings[0].top);

  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/about');
  t = await tops();
  const legal = (await footer.getByRole('navigation', { name: 'Legal' }).boundingBox())!;
  const copyright = (await footer.getByText(/All rights reserved/).boundingBox())!;
  const order = [t.brand.y, ...t.headings.map((h) => h.top), legal.y, copyright.y];
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  // Links are comfortably tappable.
  for (const link of await footer.getByRole('link').all()) {
    const box = (await link.boundingBox())!;
    expect(box.height, (await link.textContent()) ?? '').toBeGreaterThanOrEqual(24);
  }
});

test('policy pages: one centred document column sharing the title\'s left edge', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'widths set explicitly');
  test.setTimeout(180_000);
  for (const path of [...POLICY_PAGES.map((p) => p.path), '/accessibility']) {
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const h1 = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
      const article = (await page.locator('main article').boundingBox())!;
      const firstH2 = (await page.locator('main article h2').first().boundingBox())!;
      const label = `${path} @ ${width}`;
      expect(Math.abs(h1.x - article.x), label).toBeLessThan(2);
      expect(Math.abs(firstH2.x - article.x), label).toBeLessThan(2);
      const left = article.x;
      const right = width - (article.x + article.width);
      if (width >= 1440) {
        expect(article.width, label).toBeGreaterThanOrEqual(1000);
        expect(article.width, label).toBeLessThanOrEqual(1100);
      }
      expect(Math.abs(left - right), label).toBeLessThan(20); // centred (scrollbar tolerance)
      if (width === 375) {
        expect(left, label).toBeGreaterThanOrEqual(20);
        expect(left, label).toBeLessThanOrEqual(24);
      }
      // Paragraphs use the full column (no inherited narrow measure).
      const paraWidths = await page.locator('main article > p').evaluateAll((ps) => ps.map((p) => p.getBoundingClientRect().width));
      expect(Math.max(...paraWidths), label).toBeGreaterThan(article.width - 2);
    }
  }
});
