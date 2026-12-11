import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { body, review } from '../../test/googleReviewsFixtures';
import { GoogleReviews } from './GoogleReviews';

// The test run pins the offline demo flags; these tests exercise the real HTTP path (fetch is stubbed below).
const mockEnv = vi.hoisted(() => ({ env: { apiBaseUrl: 'http://api.stride.test/api/v1', useMockApi: false, apiTimeoutMs: 15000 } }));
vi.mock('../../config/env', () => mockEnv);

/** jsdom has no IntersectionObserver, so the component loads immediately. All data is synthetic. */
function mockFetch(response: () => Promise<Response>) {
  const spy = vi.fn(response);
  vi.stubGlobal('fetch', spy);
  return spy;
}
const json = (data: unknown, status = 200) => () => Promise.resolve(new Response(JSON.stringify(data), { status }));

async function renderLoaded() {
  const view = render(<GoogleReviews />);
  await act(async () => {});
  return view;
}

afterEach(() => vi.unstubAllGlobals());

describe('GoogleReviews', () => {
  it('shows the actual rating, count and each review in Google’s order', async () => {
    mockFetch(json(body([review(2), review(1)], { rating: 5, user_rating_count: 2 })));
    await renderLoaded();

    expect(screen.getByRole('heading', { level: 2, name: 'Happy Clients' })).toBeInTheDocument();
    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByText('Based on 2 Google reviews')).toBeInTheDocument();
    const cards = screen.getAllByRole('article');
    expect(cards.map((c) => within(c).getByText(/^Reviewer \d$/).textContent)).toEqual(['Reviewer 2', 'Reviewer 1']);
    expect(within(cards[0]).getByText('Synthetic review 2')).toBeInTheDocument();
    expect(within(cards[0]).getByText('2 weeks ago').closest('time')).toHaveAttribute('dateTime', '2026-11-03T10:00:00Z');
    expect(within(cards[0]).getByText('Rated 5 out of 5.')).toBeInTheDocument();
    expect(within(cards[0]).getByRole('link', { name: /Reviewer 2 \(Google profile/ })).toHaveAttribute('href', 'https://www.google.com/maps/contrib/2');
    // The date links to the review on Google Maps; no separate View/Report links.
    expect(within(cards[0]).getByRole('link', { name: /2 weeks ago \(view this review on Google Maps/ })).toHaveAttribute('href', 'https://www.google.com/maps/reviews/data=2');
    expect(within(cards[0]).queryByRole('link', { name: /Report|View on Google Maps/ })).toBeNull();
    expect(screen.queryByText('Google reviews')).toBeNull(); // no eyebrow
  });

  it('shows the compact Google attribution and order line, and only the Review Us link', async () => {
    mockFetch(json(body([review(1)])));
    await renderLoaded();

    const attribution = screen.getByText('Google Maps', { selector: 'span' });
    expect(attribution).toHaveAttribute('translate', 'no');
    expect(screen.getByText('Sorted by relevance')).toBeInTheDocument();
    expect(screen.queryByText('Reviews from Google Maps, in Google’s order of relevance.')).toBeNull();
    expect(screen.queryByRole('link', { name: /Read All Reviews/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Review Us on Google/ })).toHaveAttribute('href', 'https://www.google.com/maps/place//data=write');
    expect(document.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it('shows up to five reviews and never repeats one to fill space', async () => {
    mockFetch(json(body([1, 2, 3, 4, 5, 6, 7].map((n) => review(n)))));
    await renderLoaded();
    expect(screen.getAllByRole('article')).toHaveLength(5);

    vi.unstubAllGlobals();
    mockFetch(json(body([review(9)])));
    const second = render(<GoogleReviews />);
    await act(async () => {});
    expect(within(second.container).getAllByRole('article')).toHaveLength(1);
  });

  it('renders nothing for zero reviews, API errors and network failures', async () => {
    for (const response of [
      json(body([])),
      json({ status: 'unavailable', message: 'Google reviews are not available right now.' }, 503),
      json({ message: 'Too Many Attempts.' }, 429),
      () => Promise.reject(new TypeError('Failed to fetch')),
    ]) {
      mockFetch(response);
      const { container, unmount } = await renderLoaded();
      expect(container.querySelector('section')).toBeNull();
      expect(container.textContent).toBe('');
      unmount();
      vi.unstubAllGlobals();
    }
  });

  it('the offline demo build makes no request and shows nothing', async () => {
    mockEnv.env.useMockApi = true;
    try {
      const spy = mockFetch(json(body([review(1)])));
      const { container } = await renderLoaded();
      expect(spy).not.toHaveBeenCalled();
      expect(container.textContent).toBe('');
    } finally {
      mockEnv.env.useMockApi = false;
    }
  });

  it('requests the API base URL’s google-reviews endpoint', async () => {
    const spy = mockFetch(json(body([review(1)])));
    await renderLoaded();
    expect(spy).toHaveBeenCalledWith('http://api.stride.test/api/v1/google-reviews', expect.objectContaining({ cache: 'no-store' }));
  });

  it('falls back to initials when a photo is missing or fails to load', async () => {
    mockFetch(json(body([review(1, { author_name: 'Ana Maria', author_photo_uri: null }), review(2, { author_name: 'jumana' })])));
    const { container } = await renderLoaded();

    expect(screen.getByText('AM')).toBeInTheDocument();
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
    fireEvent.error(img!);
    expect(screen.getByText('J')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('handles missing optional links and ratings gracefully', async () => {
    mockFetch(
      json(
        body([review(1, { author_uri: null, flag_content_uri: null, rating: null, relative_time: null })], {
          rating: null,
          user_rating_count: null,
          reviews_uri: null,
          google_maps_uri: null,
          write_a_review_uri: null,
        }),
      ),
    );
    await renderLoaded();

    expect(screen.queryByText(/Based on/)).toBeNull();
    expect(screen.queryByText(/out of 5/)).toBeNull();
    expect(screen.queryByRole('link', { name: /Read All Reviews|Review Us|Report|Google profile/ })).toBeNull();
    expect(screen.getByText('Reviewer 1')).toBeInTheDocument();
    // Falls back to the publish date, still linked to the review on Google Maps.
    expect(screen.getByRole('link', { name: /November 2, 2026 \(view this review on Google Maps/ })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/reviews/data=1',
    );
    expect(screen.getByText('Google Maps', { selector: 'span' })).toBeInTheDocument(); // attribution stays
  });

  it('toggles long text with an accessible Read more button', async () => {
    mockFetch(json(body([review(1, { text: 'Long '.repeat(400) })])));
    // jsdom has no layout: report the clamped paragraph as overflowing.
    const heights = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(160);
    await renderLoaded();

    const button = screen.getByRole('button', { name: /Read more of Reviewer 1’s review/ });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    const text = document.getElementById(button.getAttribute('aria-controls')!);
    expect(text?.textContent).toBe('Long '.repeat(400));
    fireEvent.click(button);
    expect(screen.getByRole('button', { name: /Read less/ })).toHaveAttribute('aria-expanded', 'true');
    heights.mockRestore();
  });
});
