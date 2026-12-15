import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Live TV`,
  description: `Watch live TV channels on ${SITE_NAME}: news, sports, entertainment, movies, kids and music, with a full program guide.`,
  path: "/live-tv",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
