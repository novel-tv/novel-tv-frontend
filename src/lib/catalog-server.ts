import type { Genre, PaginatedResponse } from "./catalog-types";
import type { Movie } from "./movies";
import type { Series } from "./series";
import { absoluteUrl } from "./seo";
import { fetchPublic } from "./server-fetch";

/**
 * Server-side catalog reads for the list pages (movies, TV shows,
 * originals). Each returns null if any request failed, so the client
 * component falls back to loading the data itself.
 */

async function list<T>(path: string): Promise<T[] | null> {
  const result = await fetchPublic<PaginatedResponse<T>>(path);
  return result.status === "ok" ? result.data.data : null;
}

export async function loadGenres(): Promise<Genre[] | null> {
  const result = await fetchPublic<{ data: Genre[] }>("genres", 300);
  return result.status === "ok" ? result.data.data : null;
}

export function loadMovies(query: string): Promise<Movie[] | null> {
  return list<Movie>(`movies?${query}`);
}

export function loadSeries(query: string): Promise<Series[] | null> {
  return list<Series>(`series?${query}`);
}

/** schema.org ItemList of title pages, so crawlers see the page as a catalog. */
export function itemListJsonLd(
  name: string,
  items: { title: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      url: absoluteUrl(item.path),
    })),
  };
}
