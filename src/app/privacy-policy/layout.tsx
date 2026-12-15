import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Privacy Policy`,
  description: `How ${SITE_NAME} collects, uses and protects your personal information.`,
  path: "/privacy-policy",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
