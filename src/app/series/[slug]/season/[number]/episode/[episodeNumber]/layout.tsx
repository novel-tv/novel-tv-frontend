import type { Metadata } from "next";
import { episodeMetadata } from "@/lib/seo";
import type { Series } from "@/lib/series";
import { fetchPublic } from "@/lib/server-fetch";

// Metadata only; the episode page itself is a client component (playback needs the signed-in user).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; number: string; episodeNumber: string }>;
}): Promise<Metadata> {
  const { slug, number, episodeNumber } = await params;
  const result = await fetchPublic<{ data: Series }>(`series/${encodeURIComponent(slug)}`);
  if (result.status !== "ok") return {};
  return episodeMetadata(result.data.data, Number(number), Number(episodeNumber)) ?? {};
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
