import { defineConfig, devices } from '@playwright/test';

/**
 * Online scheduling PAUSED (src/config/booking.ts) against a production build: BOOKING_OPENS_AT is a fixed far-future
 * moment, so these checks stay valid after the real opening date. The API base URL is the reserved .test host; every
 * outside request is intercepted by the spec, so nothing reaches Laravel or SPRY. Run with: npm run test:e2e:paused
 * Note: this rebuilds .next/; run `npm run build` again before deploying.
 */
const channel = process.env.PW_CHANNEL ?? 'msedge';
const port = 4175;

export default defineConfig({
  testDir: './e2e-paused',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  outputDir: 'test-results/paused',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    channel: channel === 'chromium' ? undefined : channel,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 400_000,
    env: {
      NEXT_PUBLIC_OFFLINE_FORM_TEST: 'false',
      NEXT_PUBLIC_API_BASE_URL: 'http://api.stride.test/api/v1',
      SITE_URL: '',
      SITE_ENV: '',
      BOOKING_OPENS_AT: '2999-01-01T00:00:00-06:00',
    },
  },
});
