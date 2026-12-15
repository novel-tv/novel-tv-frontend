import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} Originals`,
  description: `Movies and series made for ${SITE_NAME}. Watch ${SITE_NAME} Originals, only on ${SITE_NAME}.`,
  path: "/originals",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
