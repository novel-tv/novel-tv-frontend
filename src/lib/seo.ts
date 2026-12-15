import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./brand";
import type { CastMember, Director } from "./catalog-types";
import type { Movie } from "./movies";
import type { Series } from "./series";
import { billingPeriodLabel, type SubscriptionPlan } from "./subscriptions";

export const DEFAULT_SHARE_IMAGE = "/images/og-default.png";

/** Cuts text to a search-snippet length on a word boundary. */
export function truncate(text: string | null | undefined, max = 160): string | undefined {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** ISO 8601 duration, e.g. 113 → "PT1H53M". */
function isoDuration(minutes: number | null): string | undefined {
  if (!minutes) return undefined;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `PT${hours ? `${hours}H` : ""}${rest ? `${rest}M` : ""}`;
}

function people(list: (Director | CastMember)[] | undefined) {
  if (!list?.length) return undefined;
  return list.map((person) => ({ "@type": "Person", name: person.name }));
}

function images(...urls: (string | null | undefined)[]): string[] | undefined {
  const list = urls.filter((url): url is string => Boolean(url));
  return list.length ? list : undefined;
}

/** Title, description, link previews and canonical URL for a movie or series page. */
export function titleMetadata(
  item: Movie | Series,
  options: { path: string; year: number | null; ogType: "video.movie" | "video.tv_show" },
): Metadata {
  const title = options.year ? `${item.title} (${options.year})` : item.title;
  const description =
    truncate(item.synopsis) ?? `Watch ${item.title} on ${SITE_NAME}. Movies, TV shows, live TV and originals.`;
  // Falls back to the site-wide share image, because a page's own
  // openGraph replaces the layout's rather than merging with it.
  const image = item.backdrop_url ?? item.poster_url ?? DEFAULT_SHARE_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: options.path },
    openGraph: {
      type: options.ogType,
      url: options.path,
      title: `${title} | ${SITE_NAME}`,
      description,
      siteName: SITE_NAME,
      images: [{ url: image, alt: item.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image],
    },
  };
}

export function movieJsonLd(movie: Movie): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    url: absoluteUrl(`/movies/${movie.slug}`),
    description: movie.synopsis ?? undefined,
    image: images(movie.poster_url, movie.backdrop_url),
    dateCreated: movie.release_year ? String(movie.release_year) : undefined,
    duration: isoDuration(movie.runtime_minutes),
    contentRating: movie.certification ?? undefined,
    genre: movie.genres?.map((genre) => genre.name),
    inLanguage: movie.languages?.map((language) => language.code),
    countryOfOrigin: movie.country ? { "@type": "Country", name: movie.country.name } : undefined,
    director: people(movie.directors),
    actor: people(movie.cast),
    trailer: movie.trailer_url ? { "@type": "VideoObject", name: `${movie.title} trailer`, embedUrl: movie.trailer_url } : undefined,
  };
}

export function seriesJsonLd(series: Series): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: series.title,
    url: absoluteUrl(`/series/${series.slug}`),
    description: series.synopsis ?? undefined,
    image: images(series.poster_url, series.backdrop_url),
    startDate: series.first_air_year ? String(series.first_air_year) : undefined,
    contentRating: series.certification ?? undefined,
    genre: series.genres?.map((genre) => genre.name),
    inLanguage: series.languages?.map((language) => language.code),
    countryOfOrigin: series.country ? { "@type": "Country", name: series.country.name } : undefined,
    director: people(series.directors),
    actor: people(series.cast),
    numberOfSeasons: series.seasons?.length || undefined,
    containsSeason: series.seasons?.map((season) => ({
      "@type": "TVSeason",
      seasonNumber: season.number,
      name: season.title ?? `Season ${season.number}`,
      url: absoluteUrl(`/series/${series.slug}/season/${season.number}`),
      numberOfEpisodes: season.episodes?.length || undefined,
    })),
  };
}

const ISO_PERIOD: Record<SubscriptionPlan["billing_interval"], string> = {
  monthly: "P1M",
  semiannual: "P6M",
  yearly: "P1Y",
};

/** "Basic $50/month (3 screens)", for descriptions and answer engines. */
export function planSummary(plan: SubscriptionPlan): string {
  const price = Number.isInteger(plan.price) ? plan.price.toFixed(0) : plan.price.toFixed(2);
  return `${plan.name} $${price}/${billingPeriodLabel(plan)} (${plan.max_screens} screen${plan.max_screens === 1 ? "" : "s"})`;
}

/** The subscription as a schema.org Product with one recurring Offer per plan. */
export function plansJsonLd(plans: SubscriptionPlan[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${SITE_NAME} streaming subscription`,
    description: "Movies, TV shows, live TV and originals on every device.",
    brand: { "@type": "Brand", name: SITE_NAME },
    url: absoluteUrl("/pricing"),
    image: absoluteUrl(DEFAULT_SHARE_IMAGE),
    offers: plans.map((plan) => ({
      "@type": "Offer",
      name: `${SITE_NAME} ${plan.name}`,
      description: `${plan.max_screens} screens at once${plan.trial_label ? `, ${plan.trial_label} free trial` : ""}`,
      price: plan.price.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/pricing"),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.price.toFixed(2),
        priceCurrency: "USD",
        billingDuration: ISO_PERIOD[plan.billing_interval],
      },
    })),
  };
}

/**
 * Metadata for a regular public page: its own title, description,
 * canonical URL and share tags (with the default share image, since a
 * page's openGraph replaces the layout's).
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_SHARE_IMAGE],
    },
  };
}

/** For account, checkout and sign-in pages: a title, but kept out of search results. */
export function privatePageMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: false } };
}

/** Metadata for a season or episode page, from its series (null if not found). */
export function episodeMetadata(
  series: Series,
  seasonNumber: number,
  episodeNumber?: number,
): Metadata | null {
  const season = series.seasons?.find((s) => s.number === seasonNumber);
  if (!season) return null;

  const episode = episodeNumber === undefined ? undefined : season.episodes?.find((e) => e.number === episodeNumber);
  if (episodeNumber !== undefined && !episode) return null;

  const path = `/series/${series.slug}/season/${seasonNumber}${episode ? `/episode/${episode.number}` : ""}`;
  const title = episode
    ? `${series.title} S${seasonNumber} E${episode.number}: ${episode.title}`
    : `${series.title}: ${season.title ?? `Season ${seasonNumber}`}`;
  const description =
    truncate(episode?.overview ?? season.overview ?? series.synopsis) ??
    `Watch ${series.title} season ${seasonNumber} on ${SITE_NAME}.`;
  const image = episode?.still_url ?? series.backdrop_url ?? series.poster_url ?? DEFAULT_SHARE_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: episode ? "video.episode" : "video.tv_show",
      url: path,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: [image] },
  };
}
