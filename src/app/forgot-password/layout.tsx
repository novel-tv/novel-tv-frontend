import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo";

// Kept out of search results; the page itself is a client component.
export const metadata: Metadata = privatePageMetadata("Forgot Password");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
