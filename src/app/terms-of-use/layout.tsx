import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Terms of Use`,
  description: `The terms that apply when you use ${SITE_NAME}, including subscriptions, billing and acceptable use.`,
  path: "/terms-of-use",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
