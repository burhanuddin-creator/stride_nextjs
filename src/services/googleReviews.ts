/**
 * Homepage Google reviews: GET {apiBaseUrl}/google-reviews on the Laravel API (which holds the Google key and calls
 * Places API (New)). Fetched in the visitor's browser each time the section is shown — never cached, stored or built
 * into a page (Google Maps Platform policies; the API answers with Cache-Control: no-store). Anything malformed is
 * dropped, never filled in: a failure means no section, not placeholder reviews or ratings.
 */

export interface GoogleReview {
  authorName: string;
  authorUri: string | null;
  authorPhotoUri: string | null;
  /** 1–5, or null when Google gives none. */
  rating: number | null;
  text: string | null;
  relativeTime: string | null;
  /** ISO 8601 timestamp, or null. */
  publishTime: string | null;
  /** Google's link to this review (required by Google to be shown). */
  googleMapsUri: string;
  flagContentUri: string | null;
  /** True when Google translated the text (language differs from the original). */
  translated: boolean;
}

export interface GoogleReviewsData {
  place: {
    rating: number | null;
    userRatingCount: number | null;
    googleMapsUri: string | null;
    reviewsUri: string | null;
    writeAReviewUri: string | null;
  };
  /** At most five, in the order Google returned them. */
  reviews: GoogleReview[];
  /** How the backend ordered the reviews ("relevance" = Google's order). */
  order: string | null;
  orderNotice: string;
}

export const MAX_REVIEWS = 5;

/** The backend serves Google's relevance order; this is its notice, used only if the field is missing. */
const DEFAULT_ORDER_NOTICE = 'Reviews from Google Maps, in Google’s order of relevance.';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const text = (value: unknown, max = 5000): string | null =>
  typeof value === 'string' && value.trim() !== '' && value.length <= max ? value : null;

/** Only absolute https links are passed on to the page. */
function httpsUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

const starRating = (value: unknown, min: number): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= 5 ? value : null;

function parseReview(value: unknown): GoogleReview | null {
  if (!isRecord(value)) return null;
  const authorName = text(value.author_name, 300);
  const googleMapsUri = httpsUrl(value.google_maps_uri);
  // Without an author or Google's link the review cannot be attributed as Google requires: leave it out.
  if (!authorName || !googleMapsUri) return null;
  const publishTime = text(value.publish_time, 40);
  const language = text(value.language, 20);
  const originalLanguage = text(value.original_language, 20);
  return {
    authorName,
    authorUri: httpsUrl(value.author_uri),
    authorPhotoUri: httpsUrl(value.author_photo_uri),
    rating: starRating(value.rating, 1),
    text: text(value.text),
    relativeTime: text(value.relative_time, 100),
    publishTime: publishTime && !Number.isNaN(Date.parse(publishTime)) ? publishTime : null,
    googleMapsUri,
    flagContentUri: httpsUrl(value.flag_content_uri),
    translated: language !== null && originalLanguage !== null && language !== originalLanguage,
  };
}

/** Validates the API body. Returns null when it is not a usable success response. */
export function parseGoogleReviews(body: unknown): GoogleReviewsData | null {
  if (!isRecord(body) || !isRecord(body.data)) return null;
  const { place, reviews, attribution } = body.data;
  if (!isRecord(place) || !Array.isArray(reviews)) return null;

  const count = place.user_rating_count;
  return {
    place: {
      rating: starRating(place.rating, 0),
      userRatingCount: typeof count === 'number' && Number.isInteger(count) && count >= 0 ? count : null,
      googleMapsUri: httpsUrl(place.google_maps_uri),
      reviewsUri: httpsUrl(place.reviews_uri),
      writeAReviewUri: httpsUrl(place.write_a_review_uri),
    },
    reviews: reviews
      .map(parseReview)
      .filter((r): r is GoogleReview => r !== null)
      .slice(0, MAX_REVIEWS),
    order: isRecord(attribution) ? text(attribution.order, 40) : null,
    orderNotice: (isRecord(attribution) && text(attribution.order_notice, 300)) || DEFAULT_ORDER_NOTICE,
  };
}

interface FetchOptions {
  baseUrl: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

/** One fresh request. Resolves to null on any failure (network, timeout, non-2xx, malformed body). */
export async function fetchGoogleReviews({ baseUrl, timeoutMs = 10_000, signal, fetchImpl }: FetchOptions): Promise<GoogleReviewsData | null> {
  const doFetch = fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  const timer = setTimeout(abort, timeoutMs);
  try {
    const response = await doFetch(`${baseUrl}/google-reviews`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return parseGoogleReviews(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/** "Moiz Broachwala" → "MB", "jumana" → "J" (photo fallback). */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase();
}
