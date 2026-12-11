import { describe, expect, it, vi } from 'vitest';
import { body, review } from '../test/googleReviewsFixtures';
import { fetchGoogleReviews, initials, parseGoogleReviews } from './googleReviews';

describe('parseGoogleReviews', () => {
  it('keeps Google’s order and wording and maps every field', () => {
    const parsed = parseGoogleReviews(body([review(3), review(1, { text: '  Line one\n\nLine two  ' })]));
    expect(parsed?.reviews.map((r) => r.authorName)).toEqual(['Reviewer 3', 'Reviewer 1']);
    expect(parsed?.reviews[1].text).toBe('  Line one\n\nLine two  ');
    expect(parsed?.reviews[0]).toEqual({
      authorName: 'Reviewer 3',
      authorUri: 'https://www.google.com/maps/contrib/3',
      authorPhotoUri: 'https://lh3.googleusercontent.com/a/3',
      rating: 5,
      text: 'Synthetic review 3',
      relativeTime: '3 weeks ago',
      publishTime: '2026-11-04T10:00:00Z',
      googleMapsUri: 'https://www.google.com/maps/reviews/data=3',
      flagContentUri: 'https://www.google.com/local/review/rap/report?r=3',
      translated: false,
    });
    expect(parsed?.place).toEqual({
      rating: 4.8,
      userRatingCount: 12,
      googleMapsUri: 'https://maps.google.com/?cid=1',
      reviewsUri: 'https://www.google.com/maps/place//data=reviews',
      writeAReviewUri: 'https://www.google.com/maps/place//data=write',
    });
    expect(parsed?.orderNotice).toBe('Reviews from Google Maps, in Google’s order of relevance.');
  });

  it('caps at five and drops reviews that cannot be attributed, without filling the gap', () => {
    const parsed = parseGoogleReviews(
      body([review(1, { author_name: '' }), review(2, { google_maps_uri: 'http://insecure.test' }), ...[3, 4, 5, 6, 7, 8].map((n) => review(n))]),
    );
    expect(parsed?.reviews.map((r) => r.authorName)).toEqual(['Reviewer 3', 'Reviewer 4', 'Reviewer 5', 'Reviewer 6', 'Reviewer 7']);
    expect(parseGoogleReviews(body([review(1)]))?.reviews).toHaveLength(1);
  });

  it('nulls unsafe links and invalid values instead of inventing them', () => {
    const parsed = parseGoogleReviews(
      body([review(1, { author_photo_uri: 'javascript:alert(1)', author_uri: null, rating: 9, text: null, publish_time: 'soon', language: 'en', original_language: 'es' })], {
        rating: null,
        user_rating_count: '12',
        reviews_uri: null,
        write_a_review_uri: 'http://x.test',
      }),
    );
    const r = parsed!.reviews[0];
    expect([r.authorPhotoUri, r.authorUri, r.rating, r.text, r.publishTime]).toEqual([null, null, null, null, null]);
    expect(r.translated).toBe(true);
    expect(parsed!.place).toMatchObject({ rating: null, userRatingCount: null, reviewsUri: null, writeAReviewUri: null });
  });

  it('rejects bodies that are not a success response', () => {
    for (const bad of [null, 'x', {}, { status: 'unavailable', message: 'Google reviews are not available right now.' }, { data: { place: {}, reviews: 'x' } }]) {
      expect(parseGoogleReviews(bad)).toBeNull();
    }
  });
});

describe('fetchGoogleReviews', () => {
  const ok = (json: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(json), { status, headers: { 'Content-Type': 'application/json' } }));

  it('requests the endpoint fresh, without credentials', async () => {
    const fetchImpl = vi.fn(() => ok(body([review(1)])));
    const result = await fetchGoogleReviews({ baseUrl: 'https://api.example.test/api/v1', fetchImpl });
    expect(result?.reviews).toHaveLength(1);
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.example.test/api/v1/google-reviews',
      expect.objectContaining({ method: 'GET', cache: 'no-store', credentials: 'omit' }),
    );
  });

  it('resolves to null on errors, timeouts and malformed bodies', async () => {
    const unavailable = { status: 'unavailable', message: 'Google reviews are not available right now.' };
    expect(await fetchGoogleReviews({ baseUrl: '', fetchImpl: () => ok(unavailable, 503) })).toBeNull();
    expect(await fetchGoogleReviews({ baseUrl: '', fetchImpl: () => ok({ message: 'Too Many Attempts.' }, 429) })).toBeNull();
    expect(await fetchGoogleReviews({ baseUrl: '', fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')) })).toBeNull();
    expect(await fetchGoogleReviews({ baseUrl: '', fetchImpl: () => Promise.resolve(new Response('<html>', { status: 200 })) })).toBeNull();

    const hanging = (_: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
    expect(await fetchGoogleReviews({ baseUrl: '', timeoutMs: 10, fetchImpl: hanging as typeof fetch })).toBeNull();
  });
});

describe('initials', () => {
  it('uses up to two initials', () => {
    expect(initials('Moiz Broachwala')).toBe('MB');
    expect(initials('jumana')).toBe('J');
    expect(initials('  ana maria de la cruz ')).toBe('AM');
  });
});
