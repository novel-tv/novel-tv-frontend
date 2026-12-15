import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqItems } from "@/lib/demo-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Help Center`,
  description: `Answers to common questions about ${SITE_NAME}: plans and billing, devices, streaming quality, your account and cancelling.`,
  path: "/help-center",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      {children}
    </>
  );
}
