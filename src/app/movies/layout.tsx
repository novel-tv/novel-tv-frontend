import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Movies`,
  description: `Stream movies on ${SITE_NAME}: action, drama, comedy, thrillers and more. Browse by genre and start watching on any device.`,
  path: "/movies",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
