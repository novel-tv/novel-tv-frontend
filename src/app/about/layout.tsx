import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `About Us`,
  description: `Learn about ${SITE_NAME}, the streaming service for movies, TV shows, live TV and originals on every device.`,
  path: "/about",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
