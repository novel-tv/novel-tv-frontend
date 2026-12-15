import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_NAME } from "@/lib/brand";
import { DEFAULT_SHARE_IMAGE, planSummary, plansJsonLd } from "@/lib/seo";
import { fetchPublic } from "@/lib/server-fetch";
import type { GatewayAvailability, SubscriptionPlan } from "@/lib/subscriptions";
import { PricingPlans } from "./PricingPlans";

type PlansResponse = { data: SubscriptionPlan[]; meta: { gateways: GatewayAvailability } };

function loadPlans() {
  return fetchPublic<PlansResponse>("subscription-plans");
}

export async function generateMetadata(): Promise<Metadata> {
  const result = await loadPlans();
  const plans = result.status === "ok" ? result.data.data : [];

  const title = "Plans & Pricing";
  const description = plans.length
    ? `Choose your ${SITE_NAME} plan: ${plans.map(planSummary).join(", ")}. Movies, TV shows, live TV and originals.`
    : `Choose a ${SITE_NAME} plan for movies, TV shows, live TV and originals on every device.`;

  return {
    title,
    description,
    alternates: { canonical: "/pricing" },
    openGraph: {
      type: "website",
      url: "/pricing",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_SHARE_IMAGE],
    },
  };
}

export default async function PricingPage() {
  const result = await loadPlans();
  const plans = result.status === "ok" ? result.data.data : null;
  const gateways = result.status === "ok" ? result.data.meta.gateways : null;

  return (
    <>
      {plans && plans.length > 0 && <JsonLd data={plansJsonLd(plans)} />}
      <PricingPlans initialPlans={plans} initialGateways={gateways} />
    </>
  );
}
