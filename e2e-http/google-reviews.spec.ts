import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Homepage Google reviews section against an intercepted API (synthetic reviews only — never real Google content).
 * This build's API base is http://api.stride.test/api/v1 (never resolves); photos come from a fake https host served
 * locally. (The offline demo build does not request reviews at all.)
 */
const API = 'http://api.stride.test/api/v1/google-reviews';
const PHOTO_HOST = 'https://photos.stride.test';
const png = readFileSync('public/favicon.png');

function review(n: number, overrides: Record<string, unknown> = {}) {
  return {
    author_name: `Reviewer ${n}`,
    author_uri: `https://www.google.com/maps/contrib/${n}`,
    author_photo_uri: `${PHOTO_HOST}/${n}.png`,
    rating: 5,
    text: `Synthetic review number ${n}. Clear explanations and a plan that fit my week.`,
    language: 'en',
    original_language: 'en',
    relative_time: `${n} weeks ago`,
    publish_time: `2026-11-0${n}T10:00:00Z`,
    google_maps_uri: `https://www.google.com/maps/reviews/data=${n}`,
    flag_content_uri: `https://www.google.com/local/review/rap/report?r=${n}`,
    ...overrides,
  };
}

function body(reviews: unknown[], place: Record<string, unknown> = {}) {
  return {
    data: {
      place: {
        name: 'Stride Physical Therapy',
        rating: 5,
        user_rating_count: reviews.length,
        google_maps_uri: 'https://maps.google.com/?cid=1',
        reviews_uri: 'https://www.google.com/maps/place//data=reviews',
        write_a_review_uri: 'https://www.google.com/maps/place//data=write',
        ...place,
      },
      reviews,
      attribution: { source: 'Google Maps', order: 'relevance', order_notice: 'Reviews from Google Maps, in Google’s order of relevance.' },
    },
  };
}

async function serve(page: Page, status: number, json: unknown) {
  let calls = 0;
  await page.route(API, (route) => {
    calls++;
    return route.fulfill({ status, contentType: 'application/json', headers: { 'Cache-Control': 'no-store, private' }, body: JSON.stringify(json) });
  });
  await page.route(`${PHOTO_HOST}/**`, (route) =>
    route.request().url().includes('broken') ? route.fulfill({ status: 404, body: '' }) : route.fulfill({ status: 200, contentType: 'image/png', body: png }),
  );
  return () => calls;
}

/** Scroll to the bottom (where the section lives) so the lazy loader fires. */
async function scrollToReviews(page: Page) {
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
}

const section = (page: Page) => page.locator('section#google-reviews');
const cards = (page: Page) => section(page).getByRole('article');

async function pageOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

for (const [layout, width, height] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
] as const) test(`two reviews (${layout}): balanced cards on desktop, swipeable on mobile, with rating, links and attribution`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  const calls = await serve(page, 200, body([review(1), review(2, { author_photo_uri: null, author_name: 'jumana' })], { user_rating_count: 2 }));
  await page.goto('/');
  expect(calls()).toBe(0); // not fetched until the section is near the viewport
  await scrollToReviews(page);

  await expect(section(page).getByRole('heading', { level: 2, name: 'Happy Clients' })).toBeVisible();
  await expect(section(page).getByText('5.0', { exact: true })).toBeVisible();
  await expect(section(page).getByText('Based on 2 Google reviews')).toBeVisible();
  await expect(cards(page)).toHaveCount(2);
  await expect(cards(page).nth(0)).toContainText('Reviewer 1');
  await expect(cards(page).nth(1)).toContainText('jumana');
  await expect(cards(page).nth(1).getByText('J', { exact: true })).toBeVisible(); // initials fallback
  await expect(cards(page).nth(0).locator('img')).toHaveJSProperty('complete', true);
  await expect(section(page).locator('[translate="no"]', { hasText: 'Google Maps' })).toBeVisible();
  await expect(section(page).getByText('Sorted by relevance')).toBeVisible();
  await expect(section(page).getByRole('link', { name: /Read All Reviews|View on Google Maps|Report/ })).toHaveCount(0);
  await expect(cards(page).nth(0).getByRole('link', { name: /1 weeks ago \(view this review on Google Maps/ })).toHaveAttribute('href', 'https://www.google.com/maps/reviews/data=1');
  await expect(section(page).getByRole('link', { name: /Review Us on Google/ })).toHaveAttribute('href', 'https://www.google.com/maps/place//data=write');
  expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')).not.toMatch(/AggregateRating|"@type":\s*"Review"/);
  // Placed above the footer, after the location section.
  expect(await page.evaluate(() => document.querySelector('#google-reviews')?.previousElementSibling?.id)).toBe('home-location');
  expect(calls()).toBe(1);

  const [a, b] = [await cards(page).nth(0).boundingBox(), await cards(page).nth(1).boundingBox()];
  if (layout === 'desktop') {
    expect(Math.abs(a!.width - b!.width)).toBeLessThan(1);
    expect(Math.abs(a!.height - b!.height)).toBeLessThan(1);
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(1);
    const track = (await section(page).getByRole('list', { name: 'Google reviews' }).boundingBox())!;
    expect(b!.x + b!.width - a!.x).toBeGreaterThan(track.width * 0.95); // the pair fills the row
    expect(a!.width).toBeGreaterThan(track.width * 0.45);
    await expect(section(page).getByRole('button', { name: 'Next reviews' })).toHaveCount(0); // nothing to page through
  } else {
    // One card at a time with the next peeking in; arrows and a position label support the swipe.
    const track = section(page).getByRole('list', { name: 'Google reviews' });
    const trackBox = await track.boundingBox();
    expect(a!.width / trackBox!.width).toBeGreaterThan(0.8);
    expect(a!.width / trackBox!.width).toBeLessThan(0.9);
    await expect(section(page).getByText('Review 1 of 2')).toBeVisible();
    await track.evaluate((el) => el.scrollTo({ left: el.scrollWidth })); // swipe
    await expect(section(page).getByText('Review 2 of 2')).toBeVisible();
    await expect(section(page).getByRole('button', { name: 'Next reviews' })).toHaveAttribute('aria-disabled', 'true');
  }
  expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
});

test('five reviews: three per view on desktop, two on tablet, arrows work by keyboard', async ({ page }) => {
  await serve(page, 200, body([1, 2, 3, 4, 5].map((n) => review(n)), { user_rating_count: 37, rating: 4.86 }));
  await page.goto('/');
  await scrollToReviews(page);
  await expect(cards(page)).toHaveCount(5);
  await expect(section(page).getByText('4.9', { exact: true })).toBeVisible();
  await expect(section(page).getByText('Based on 37 Google reviews')).toBeVisible();
  for (const [i, name] of ['Reviewer 1', 'Reviewer 2', 'Reviewer 3', 'Reviewer 4', 'Reviewer 5'].entries()) {
    await expect(cards(page).nth(i)).toContainText(name);
  }

  await expect(section(page).getByText('Reviews 1–3 of 5')).toBeVisible();
  const prev = section(page).getByRole('button', { name: 'Previous reviews' });
  const next = section(page).getByRole('button', { name: 'Next reviews' });
  await expect(prev).toHaveAttribute('aria-disabled', 'true');
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(section(page).getByText('Reviews 3–5 of 5')).toBeVisible();
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await expect(next).toBeFocused(); // focus is not lost at the end
  await page.keyboard.press('Shift+Tab');
  await expect(prev).toBeFocused();
  await page.keyboard.press('Space');
  await expect(section(page).getByText('Reviews 1–3 of 5')).toBeVisible();

  await page.setViewportSize({ width: 820, height: 1000 });
  await scrollToReviews(page);
  await expect(section(page).getByText('Reviews 1–2 of 5')).toBeVisible();
  expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
});

test('long text is clamped with an accessible Read more / Read less toggle', async ({ page }) => {
  const long = Array.from({ length: 30 }, (_, i) => `Sentence ${i + 1} of a long synthetic review.`).join(' ');
  await serve(page, 200, body([review(1, { text: long }), review(2)]));
  await page.goto('/');
  await scrollToReviews(page);

  const card = cards(page).nth(0);
  const button = card.getByRole('button', { name: 'Read more of Reviewer 1’s review' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  const text = card.locator('blockquote p');
  const collapsed = (await text.boundingBox())!.height;
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(card.getByRole('button', { name: /Read less/ })).toHaveAttribute('aria-expanded', 'true');
  expect((await text.boundingBox())!.height).toBeGreaterThan(collapsed * 2);
  await expect(text).toHaveText(long); // full wording, unchanged
  await expect(cards(page).nth(1).getByRole('button', { name: /Read more/ })).toHaveCount(0); // short text: no toggle
});

test('a photo that fails to load falls back to initials', async ({ page }) => {
  await serve(page, 200, body([review(1, { author_name: 'Ana Maria', author_photo_uri: `${PHOTO_HOST}/broken.png` })]));
  await page.goto('/');
  await scrollToReviews(page);
  await expect(cards(page).nth(0).getByText('AM', { exact: true })).toBeVisible();
  await expect(cards(page).nth(0).locator('img')).toHaveCount(0);
});

for (const [label, status, json] of [
  ['API unavailable (503)', 503, { status: 'unavailable', message: 'Google reviews are not available right now.' }],
  ['rate limited (429)', 429, { message: 'Too Many Attempts.' }],
  ['zero reviews', 200, body([])],
  ['malformed body', 200, { data: null }],
] as const) {
  test(`${label}: no reviews section, no rating, and the homepage still works`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    const calls = await serve(page, status, json);
    await page.goto('/');
    await scrollToReviews(page);
    await expect.poll(calls).toBe(1);
    await expect(section(page)).toHaveCount(0);
    await expect(page.getByText('Happy Clients')).toHaveCount(0);
    await expect(page.getByText(/Based on \d+ Google review/)).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Find our Westmont clinic' })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('no review content is in the server HTML (fetched fresh in the browser only)', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).not.toContain('Happy Clients');
  expect(html).not.toContain('google-reviews');
});
