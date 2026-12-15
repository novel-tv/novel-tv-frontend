import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { fetchSiteSettings } from "@/lib/site-settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await fetchSiteSettings();

  // WordPress-style "discourage search engines" — same disallow-everything
  // behavior as WordPress's own virtual robots.txt when that box is
  // checked. It's an advisory signal, not an enforced block.
  if (settings.discourage_search_engines) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    // Lets search engines auto-discover the sitemap (src/app/sitemap.ts)
    // without waiting on a manual Search Console submission.
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
