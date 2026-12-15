import type { Metadata } from "next";
import { HomeContent } from "./HomeContent";

// Title, description and share image come from the root layout's defaults.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeContent />;
}
