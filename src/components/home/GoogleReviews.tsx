'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { env } from '../../config/env';
import { fetchGoogleReviews, initials, type GoogleReview, type GoogleReviewsData } from '../../services/googleReviews';
import { ButtonAnchor } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import styles from './GoogleReviews.module.css';

/**
 * "What Our Patients Say": up to five Google reviews, fetched fresh in the browser when the section nears the viewport.
 *
 * Why the browser and not a Server Component: Google content may not be cached or stored, so a server fetch would
 * make every homepage view a request-time render on Vercel, and all of those calls would share Vercel's IPs against
 * the API's per-IP limit. From the browser each visitor makes one call, the homepage stays a static page, and nothing
 * from Google is ever written into HTML at build time.
 *
 * Nothing is shown until real data arrives; an error, a malformed answer or zero reviews leaves no section at all —
 * never placeholder reviews, repeated cards or a made-up rating. No Review/AggregateRating structured data.
 */
export function GoogleReviews() {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<GoogleReviewsData | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    // The offline demo build has no API to ask (and never shows sample reviews).
    if (!el || env.useMockApi) return;
    const controller = new AbortController();
    const load = () => {
      void fetchGoogleReviews({ baseUrl: env.apiBaseUrl, signal: controller.signal }).then((result) => {
        if (!controller.signal.aborted) setData(result);
      });
    };
    if (typeof IntersectionObserver === 'undefined') {
      load();
      return () => controller.abort();
    }
    // Load a little before the section scrolls into view: each request is a billed Google call.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '900px 0px' },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  if (!data || data.reviews.length === 0) return <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />;
  return <ReviewsSection data={data} />;
}

const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

function ReviewsSection({ data }: { data: GoogleReviewsData }) {
  const { place, reviews, orderNotice } = data;
  const allReviewsUri = place.reviewsUri ?? place.googleMapsUri;
  const hasSummary = place.rating !== null || place.userRatingCount !== null;

  return (
    <section className={styles.section} aria-labelledby="google-reviews-title" id="google-reviews">
      <div className="container">
        <div className={styles.head}>
          <div>
            <Eyebrow>Google reviews</Eyebrow>
            <h2 id="google-reviews-title" className={styles.title}>
              What Our Patients Say
            </h2>
          </div>
          {hasSummary && (
            <div className={styles.summary}>
              {place.rating !== null && (
                <p className={styles.average}>
                  <span className={styles.averageValue}>{place.rating.toFixed(1)}</span>
                  <span className="visually-hidden"> out of 5 stars on Google</span>
                  <Stars rating={place.rating} className={styles.averageStars} />
                </p>
              )}
              {place.userRatingCount !== null && <p className={styles.count}>Based on {plural(place.userRatingCount, 'Google review')}</p>}
            </div>
          )}
        </div>

        <ReviewTrack reviews={reviews} />

        <div className={styles.foot}>
          <p className={styles.attribution}>
            {/* Google's attribution: exact text, never translated, restyled or wrapped. */}
            <span translate="no" className={styles.gmp}>
              Google Maps
            </span>
            <span className={styles.notice}>{orderNotice}</span>
          </p>
          {(allReviewsUri || place.writeAReviewUri) && (
            <div className={styles.actions}>
              {allReviewsUri && (
                <ButtonAnchor href={allReviewsUri} variant="outline" arrow={false}>
                  Read All Reviews <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> on Google Maps (opens in a new tab)</span>
                </ButtonAnchor>
              )}
              {place.writeAReviewUri && (
                <ButtonAnchor href={place.writeAReviewUri} arrow={false}>
                  Review Us on Google <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </ButtonAnchor>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Swipeable row (scroll snap). Arrows and a position label appear only when the cards overflow. No autoplay. */
function ReviewTrack({ reviews }: { reviews: GoogleReview[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const trackId = useId();
  const [nav, setNav] = useState({ overflow: false, atStart: true, atEnd: true, first: 1, last: reviews.length });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const left = track.scrollLeft;
      const items = [...track.children] as HTMLElement[];
      const visible = items
        .map((item, i) => ({ i, start: item.offsetLeft, end: item.offsetLeft + item.offsetWidth }))
        .filter(({ start, end }) => start >= left - 2 && end <= left + track.clientWidth + 2)
        .map(({ i }) => i + 1);
      setNav({
        overflow: max > 1,
        atStart: left <= 1,
        atEnd: left >= max - 1,
        first: visible[0] ?? 1,
        last: visible[visible.length - 1] ?? visible[0] ?? 1,
      });
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    resize?.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      resize?.disconnect();
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track || (direction < 0 ? nav.atStart : nav.atEnd)) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  const count = reviews.length;
  const columns = { '--cols-lg': Math.min(count, 3), '--cols-md': Math.min(count, 2) } as CSSProperties;

  return (
    <div className={styles.carousel} style={columns}>
      <ul ref={trackRef} id={trackId} className={styles.track} data-count={count} aria-label="Google reviews">
        {reviews.map((review, i) => (
          <li key={`${i}-${review.googleMapsUri}`} className={styles.item}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      {nav.overflow && (
        <div className={styles.controls}>
          <p className={styles.position} aria-live="polite">
            {nav.first === nav.last ? `Review ${nav.first} of ${count}` : `Reviews ${nav.first}–${nav.last} of ${count}`}
          </p>
          <div className={styles.arrows}>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Previous reviews"
              aria-controls={trackId}
              aria-disabled={nav.atStart}
              onClick={() => page(-1)}
            >
              <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Next reviews"
              aria-controls={trackId}
              aria-disabled={nav.atEnd}
              onClick={() => page(1)}
            >
              <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });

function ReviewCard({ review }: { review: GoogleReview }) {
  const nameId = useId();
  const textId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  // Show "Read more" only when the clamped text is actually cut off (re-checked as the card resizes).
  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    resize?.observe(el);
    return () => resize?.disconnect();
  }, [expanded, review.text]);

  const absoluteDate = review.publishTime ? longDate.format(new Date(review.publishTime)) : null;
  const dateLabel = review.relativeTime ?? absoluteDate;
  const showPhoto = review.authorPhotoUri !== null && !photoFailed;

  return (
    <article className={styles.card} aria-labelledby={nameId}>
      <header className={styles.author}>
        {showPhoto ? (
          <img
            className={styles.avatar}
            src={review.authorPhotoUri ?? undefined}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className={`${styles.avatar} ${styles.initials}`} aria-hidden="true">
            {initials(review.authorName)}
          </span>
        )}
        <div className={styles.authorText}>
          <p className={styles.name}>
            {review.authorUri ? (
              <a href={review.authorUri} target="_blank" rel="noopener noreferrer" className={styles.nameLink}>
                <span id={nameId}>{review.authorName}</span>{' '}
                <span className="visually-hidden">(Google profile, opens in a new tab)</span>
              </a>
            ) : (
              <span id={nameId}>{review.authorName}</span>
            )}
          </p>
          <p className={styles.meta}>
            {review.rating !== null && (
              <>
                <Stars rating={review.rating} className={styles.cardStars} />
                <span className="visually-hidden">Rated {review.rating} out of 5. </span>
              </>
            )}
            {dateLabel &&
              (review.publishTime ? (
                <time dateTime={review.publishTime} title={absoluteDate ?? undefined}>
                  {dateLabel}
                </time>
              ) : (
                <span>{dateLabel}</span>
              ))}
          </p>
        </div>
      </header>

      {review.text && (
        <div className={styles.body}>
          <blockquote cite={review.googleMapsUri} className={styles.quote}>
            <p id={textId} ref={textRef} className={`${styles.text} ${expanded ? '' : styles.clamped}`}>
              {review.text}
            </p>
          </blockquote>
          {clamped && (
            <button type="button" className={styles.more} aria-expanded={expanded} aria-controls={textId} onClick={() => setExpanded((v) => !v)}>
              {expanded ? 'Read less' : 'Read more'}{' '}
              <span className="visually-hidden">of {review.authorName}’s review</span>
            </button>
          )}
        </div>
      )}

      <footer className={styles.cardFoot}>
        {review.translated && <span className={styles.translated}>Translated by Google</span>}
        <a href={review.googleMapsUri} target="_blank" rel="noopener noreferrer" className={styles.cardLink}>
          View on Google Maps <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> (review by {review.authorName}, opens in a new tab)</span>
        </a>
        {review.flagContentUri && (
          <a href={review.flagContentUri} target="_blank" rel="noopener noreferrer" className={styles.flagLink}>
            Report<span className="visually-hidden"> review by {review.authorName} to Google (opens in a new tab)</span>
          </a>
        )}
      </footer>
    </article>
  );
}

/** Decorative stars (the rating is also given as text): an outline row with a filled row clipped to the rating. */
function Stars({ rating, className }: { rating: number; className?: string }) {
  const fill = `${Math.max(0, Math.min(100, (rating / 5) * 100))}%`;
  const row = (filled: boolean) =>
    Array.from({ length: 5 }, (_, i) => <Star key={i} size="1em" strokeWidth={1.5} fill={filled ? 'currentColor' : 'none'} aria-hidden="true" />);
  return (
    <span className={`${styles.stars} ${className ?? ''}`} aria-hidden="true">
      <span className={styles.starsEmpty}>{row(false)}</span>
      <span className={styles.starsFull} style={{ width: fill }}>
        {row(true)}
      </span>
    </span>
  );
}
