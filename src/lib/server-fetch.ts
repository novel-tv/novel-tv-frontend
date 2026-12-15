import { API_URL } from "./api";

export type PublicFetchResult<T> =
  | { status: "ok"; data: T }
  | { status: "not_found" }
  | { status: "error" };

/**
 * Server-side read of a public API endpoint, for pages that render their
 * content (and metadata) on the server so search engines and AI crawlers
 * see it in the HTML. Sends no auth token: anything user-specific stays in
 * the client components.
 *
 * Next.js deduplicates identical fetches within one render, so calling this
 * from both generateMetadata() and the page costs a single request.
 */
export async function fetchPublic<T>(path: string, revalidateSeconds = 60): Promise<PublicFetchResult<T>> {
  try {
    const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: revalidateSeconds },
    });

    if (response.status === 404) return { status: "not_found" };
    if (!response.ok) return { status: "error" };

    return { status: "ok", data: (await response.json()) as T };
  } catch {
    return { status: "error" };
  }
}
