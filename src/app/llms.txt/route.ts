import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/brand";
import { loadMovies, loadSeries } from "@/lib/catalog-server";
import { faqItems } from "@/lib/demo-data";
import { planSummary } from "@/lib/seo";
import { fetchPublic } from "@/lib/server-fetch";
import type { SubscriptionPlan } from "@/lib/subscriptions";

// llms.txt (https://llmstxt.org): a plain-text guide to the site for AI
// assistants and answer engines. Rebuilt from live data at most hourly.
export const revalidate = 3600;

export async function GET() {
  const [plansResult, movies, series] = await Promise.all([
    fetchPublic<{ data: SubscriptionPlan[] }>("subscription-plans"),
    loadMovies("per_page=20"),
    loadSeries("per_page=20"),
  ]);
  const plans = plansResult.status === "ok" ? plansResult.data.data : [];

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a streaming service. ${SITE_DESCRIPTION}`,
    "",
    "## Plans",
    ...(plans.length
      ? plans.map((plan) => `- ${planSummary(plan)}${plan.trial_label ? `, ${plan.trial_label} free trial` : ""}`)
      : ["- See the pricing page."]),
    `- Details: ${SITE_URL}/pricing`,
    "",
    "## Pages",
    `- [Movies](${SITE_URL}/movies): the movie catalog, by genre`,
    `- [TV Shows](${SITE_URL}/tv-shows): series with every season and episode`,
    `- [Live TV](${SITE_URL}/live-tv): live channels with a program guide`,
    `- [Originals](${SITE_URL}/originals): ${SITE_NAME} Originals`,
    `- [Help Center](${SITE_URL}/help-center): common questions`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact-us)`,
    `- [Terms of Use](${SITE_URL}/terms-of-use)`,
    `- [Privacy Policy](${SITE_URL}/privacy-policy)`,
    "",
    "## Frequently asked questions",
    ...faqItems.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Movies",
    ...(movies ?? []).map((m) => `- [${m.title}${m.release_year ? ` (${m.release_year})` : ""}](${SITE_URL}/movies/${m.slug})`),
    "",
    "## TV shows",
    ...(series ?? []).map((s) => `- [${s.title}](${SITE_URL}/series/${s.slug})`),
    "",
    `Full list of pages: ${SITE_URL}/sitemap.xml`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
