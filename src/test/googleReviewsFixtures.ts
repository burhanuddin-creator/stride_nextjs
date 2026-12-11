/** Synthetic data in the API's shape (never real reviews). */
export function review(n: number, overrides: Record<string, unknown> = {}) {
  return {
    author_name: `Reviewer ${n}`,
    author_uri: `https://www.google.com/maps/contrib/${n}`,
    author_photo_uri: `https://lh3.googleusercontent.com/a/${n}`,
    rating: 5,
    text: `Synthetic review ${n}`,
    language: 'en',
    original_language: 'en',
    relative_time: `${n} weeks ago`,
    publish_time: `2026-11-0${(n % 9) + 1}T10:00:00Z`,
    google_maps_uri: `https://www.google.com/maps/reviews/data=${n}`,
    flag_content_uri: `https://www.google.com/local/review/rap/report?r=${n}`,
    ...overrides,
  };
}

export function body(reviews: unknown[], place: Record<string, unknown> = {}) {
  return {
    data: {
      place: {
        name: 'Stride Physical Therapy',
        rating: 4.8,
        user_rating_count: 12,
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
