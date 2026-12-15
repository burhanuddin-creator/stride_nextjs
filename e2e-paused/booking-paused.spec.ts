import { expect, test, type Page } from '@playwright/test';

/** Records API calls (all intercepted: nothing reaches Laravel or SPRY) and lets same-origin requests through. */
async function interceptApi(page: Page) {
  const apiCalls: string[] = [];
  await page.route('**/*', async (route, request) => {
    const url = new URL(request.url());
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return route.fallback();
    if (url.hostname === 'api.stride.test') {
      apiCalls.push(`${request.method()} ${url.pathname.replace('/api/v1', '')}`);
      return route.fulfill({ status: 503, json: { status: 'unavailable', message: 'intercepted' } });
    }
    return route.abort();
  });
  return apiCalls;
}

const MESSAGE = 'Online scheduling opens January 15, 2027. In the meantime, call (630) 828-3322 or send us a message.';

test('the scheduling page shows the opening message, never the booking form, and requests no availability', async ({ page }) => {
  const apiCalls = await interceptApi(page);
  // The server's first response already carries the paused message: no booking form at any point during hydration.
  const response = await page.request.get('/contact/schedule-appointment');
  const html = (await response.text()).replace(/<!-- -->/g, '');
  expect(html).toContain(MESSAGE.replace('(630) 828-3322', '<a href="tel:+16308283322">(630) 828-3322</a>').replace('send us a message', '<a href="/contact#request-form">send us a message</a>'));
  expect(html).not.toContain('Booking steps');
  expect(html).not.toContain('Same-day / next-day');

  await page.goto('/contact/schedule-appointment');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Schedule an Appointment');
  await expect(page.getByText(MESSAGE)).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: '(630) 828-3322', exact: true })).toHaveAttribute('href', 'tel:+16308283322');
  await expect(page.getByRole('link', { name: 'send us a message', exact: true })).toHaveAttribute('href', '/contact#request-form');
  await expect(page.getByRole('list', { name: 'Booking steps' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  await expect(page.getByText(/Same-day \/ next-day/)).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(apiCalls.filter((c) => c.includes('/scheduling'))).toEqual([]);

  await page.getByRole('link', { name: 'send us a message', exact: true }).click();
  await expect(page).toHaveURL(/\/contact#request-form$/);
  await expect(page.getByRole('button', { name: /Send My Request/ })).toBeVisible();
});

test('availability claims are hidden on Home and Contact; the general contact form still works', async ({ page }) => {
  await interceptApi(page);
  for (const path of ['/', '/contact']) {
    await page.goto(path);
    await expect(page.getByText(/Same-day \/ next-day/)).toHaveCount(0);
  }
  await expect(page.getByText('Messages are answered within 1 business day. Submitting this form does not confirm an appointment.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Send My Request/ })).toBeEnabled();
});
