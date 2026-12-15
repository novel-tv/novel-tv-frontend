import { notFound } from "next/navigation";
import type { LegalPage } from "@/lib/pages";
import { fetchPublic } from "@/lib/server-fetch";

/**
 * An admin-edited page (About, Privacy Policy, Terms of Use), rendered on
 * the server so its text is in the HTML search engines see. Content is
 * cached for 5 minutes, so admin edits appear shortly after saving.
 */
export async function SitePageContent({ slug }: { slug: string }) {
  const result = await fetchPublic<{ data: LegalPage }>(`pages/${encodeURIComponent(slug)}`, 300);

  if (result.status === "not_found") notFound();

  if (result.status === "error") {
    return (
      <section className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-background">
        <p className="font-body text-sm text-text-secondary">Something went wrong. Please try again.</p>
      </section>
    );
  }

  const page = result.data.data;

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="font-heading text-5xl uppercase text-text-primary sm:text-6xl">{page.title}</h1>

      {/* page.content is admin-authored HTML from the Filament "Site
          Pages" editor, rendered raw and styled via these descendant
          selectors. */}
      <div
        className="mt-6 space-y-6 font-body text-sm leading-relaxed text-text-secondary [&_em]:text-text-muted [&_h2]:mt-8 [&_h2]:font-ui [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-text-primary [&_p]:mt-2"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </section>
  );
}
