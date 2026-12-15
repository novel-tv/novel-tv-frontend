import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Contact Us`,
  description: `Get in touch with the ${SITE_NAME} team for help with your account, billing or streaming.`,
  path: "/contact-us",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
