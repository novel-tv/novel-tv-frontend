import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `TV Shows`,
  description: `Watch TV series on ${SITE_NAME}, every season and episode. Browse by genre and stream on your TV, phone, tablet or laptop.`,
  path: "/tv-shows",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
