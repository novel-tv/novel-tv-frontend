"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Tag, X } from "lucide-react";
import {
  billingPeriodLabel,
  changeSubscriptionPlan,
  fetchCurrentSubscription,
  fetchSubscriptionPlans,
  startSubscriptionCheckout,
  type CheckoutGateway,
  type CurrentSubscription,
  type GatewayAvailability,
  type SubscriptionPlan,
} from "@/lib/subscriptions";
import { validateCoupon, type CouponPreview } from "@/lib/coupons";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { EmbeddedCheckoutModal } from "@/components/EmbeddedCheckoutModal";

const QUALITY_LABELS: Record<SubscriptionPlan["quality_cap"], string> = {
  sd: "SD",
  hd: "HD",
  full_hd: "Full HD",
  uhd_4k: "4K Ultra HD",
};

/**
 * The interactive pricing page. page.tsx loads the plans on the server and
 * passes them in so prices are in the initial HTML; this only fetches them
 * itself if that failed. The current subscription, coupons and checkout
 * stay here.
 */
export function PricingPlans({
  initialPlans,
  initialGateways,
}: {
  initialPlans: SubscriptionPlan[] | null;
  initialGateways: GatewayAvailability | null;
}) {
  const router = useRouter();
  const { user } = useAuth();

  const [plans, setPlans] = useState<SubscriptionPlan[]>(initialPlans ?? []);
  const [gateways, setGateways] = useState<GatewayAvailability>(initialGateways ?? { stripe: true, paypal: true });
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(initialPlans === null);
  const [checkoutKey, setCheckoutKey] = useState<string | null>(null);
  const [changingSlug, setChangingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [embeddedCheckout, setEmbeddedCheckout] = useState<{ clientSecret: string; publishableKey: string } | null>(
    null,
  );

  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<"idle" | "checking" | "error">("idle");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponPreview | null>(null);

  useEffect(() => {
    if (initialPlans !== null) return;

    let cancelled = false;

    (async () => {
      try {
        const data = await fetchSubscriptionPlans();
        if (!cancelled) {
          setPlans(data.plans);
          setGateways(data.gateways);
        }
      } catch {
        if (!cancelled) setPlans([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialPlans]);

  useEffect(() => {
    let cancelled = false;

    (user ? fetchCurrentSubscription() : Promise.resolve(null))
      .then((subscription) => {
        if (!cancelled) setCurrentSubscription(subscription);
      })
      .catch(() => {
        if (!cancelled) setCurrentSubscription(null);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleApplyCoupon() {
    const code = couponInput.trim();
    if (!code) return;

    setCouponStatus("checking");
    setCouponError(null);

    const result = await validateCoupon({ code });

    if (result.valid) {
      setAppliedCoupon(result);
      setCouponStatus("idle");
    } else {
      setAppliedCoupon(null);
      setCouponError(result.message);
      setCouponStatus("error");
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponStatus("idle");
    setCouponError(null);
  }

  /**
   * Client-side mirror of Coupon::discountedAmount() on the backend —
   * purely for displaying a preview price per plan. The backend is the
   * real source of truth and re-validates (including any plan-specific
   * restriction this preview can't check without a round trip per plan)
   * when checkout actually submits the code.
   */
  function priceWithCoupon(plan: SubscriptionPlan): number {
    if (!appliedCoupon) return plan.price;

    const discount =
      appliedCoupon.discount_type === "percent"
        ? plan.price * (appliedCoupon.discount_value / 100)
        : appliedCoupon.discount_value;

    return Math.max(plan.price - discount, 0);
  }

  async function handleSubscribe(plan: SubscriptionPlan, gateway: CheckoutGateway) {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/pricing")}`);
      return;
    }

    const key = `${plan.slug}:${gateway}`;
    setError(null);
    setCheckoutKey(key);

    try {
      const result = await startSubscriptionCheckout(plan.slug, gateway, appliedCoupon?.code);
      if (result.gateway === "stripe") {
        setEmbeddedCheckout({ clientSecret: result.clientSecret, publishableKey: result.publishableKey });
      } else {
        // PayPal isn't part of this change — still a redirect, same as before.
        window.location.assign(result.url);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setCheckoutKey(null);
    }
  }

  async function handleCheckoutComplete() {
    setEmbeddedCheckout(null);
    setCheckoutKey(null);
    try {
      setCurrentSubscription(await fetchCurrentSubscription());
    } catch {
      // Non-critical — the subscription section will just reflect the
      // change next time this page loads if this refresh fails.
    }
  }

  async function handleChangePlan(plan: SubscriptionPlan) {
    setError(null);
    setChangingSlug(plan.slug);

    try {
      const updated = await changeSubscriptionPlan(plan.slug);
      setCurrentSubscription(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setChangingSlug(null);
    }
  }

  return (
    <section className="min-h-[calc(100vh-64px)] bg-background">
      {embeddedCheckout && (
        <EmbeddedCheckoutModal
          clientSecret={embeddedCheckout.clientSecret}
          publishableKey={embeddedCheckout.publishableKey}
          onClose={() => {
            setEmbeddedCheckout(null);
            setCheckoutKey(null);
          }}
          onComplete={handleCheckoutComplete}
        />
      )}
      <div className="mx-auto max-w-360 px-4 py-16 sm:px-6 lg:px-10">
        <div className="text-center">
          <h1 className="font-heading text-5xl uppercase text-text-primary sm:text-6xl">
            Choose your plan
          </h1>
          <p className="mt-3 font-body text-base text-text-secondary">
            Cancel anytime. Prices in USD.
          </p>
        </div>

        {error && (
          <p className="mx-auto mt-6 max-w-md rounded-md border border-error/30 bg-error/10 px-4 py-3 text-center font-body text-sm text-error">
            {error}
          </p>
        )}

        {!isLoading && !currentSubscription && (
          <div className="mx-auto mt-8 max-w-md">
            {appliedCoupon ? (
              <div className="flex items-center justify-between gap-3 rounded-md border border-success/30 bg-success/10 px-4 py-3">
                <div className="flex items-center gap-2 font-body text-sm text-success">
                  <Tag size={16} />
                  <span>
                    Code <span className="font-semibold">{appliedCoupon.code}</span> applied —{" "}
                    {appliedCoupon.discount_type === "percent"
                      ? `${appliedCoupon.discount_value}% off`
                      : `$${appliedCoupon.discount_value.toFixed(2)} off`}
                  </span>
                </div>
                <button
                  onClick={handleRemoveCoupon}
                  aria-label="Remove coupon"
                  className="text-text-muted transition-colors duration-150 hover:text-text-primary"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-surface-light px-3 py-2.5 focus-within:border-primary">
                    <Tag size={16} className="text-text-muted" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                      placeholder="Have a coupon code?"
                      className="w-full bg-transparent font-body text-sm uppercase text-text-primary placeholder:normal-case placeholder:text-text-muted focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={!couponInput.trim() || couponStatus === "checking"}
                    className="rounded-md border border-border-light bg-surface-light px-4 py-2.5 font-ui text-sm font-semibold text-text-primary transition-colors duration-150 hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {couponStatus === "checking" ? "Checking…" : "Apply"}
                  </button>
                </div>
                {couponStatus === "error" && couponError && (
                  <p className="mt-2 font-body text-sm text-error">{couponError}</p>
                )}
              </div>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 size={24} className="animate-spin text-text-secondary" />
          </div>
        ) : (
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrentPlan = currentSubscription?.plan.id === plan.id;
              const isPendingPlan = currentSubscription?.pending_plan?.id === plan.id;
              const isUpgrade = currentSubscription ? plan.price > currentSubscription.plan.price : false;

              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-xl border p-8 shadow-md ${
                    isCurrentPlan ? "border-primary bg-surface" : "border-border bg-surface"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-ui text-xl font-bold uppercase tracking-wide text-text-primary">
                      {plan.name}
                    </h2>
                    {isCurrentPlan && (
                      <span className="rounded-full bg-primary/15 px-3 py-1 font-ui text-xs font-bold uppercase tracking-wide text-primary">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex flex-wrap items-baseline gap-2 font-heading text-4xl text-text-primary">
                    {appliedCoupon ? (
                      <>
                        <span className="text-text-muted line-through">${plan.price.toFixed(2)}</span>
                        <span>${priceWithCoupon(plan).toFixed(2)}</span>
                      </>
                    ) : (
                      <span>${plan.price.toFixed(2)}</span>
                    )}
                    <span className="font-body text-base font-normal text-text-secondary">
                      /{billingPeriodLabel(plan)}
                    </span>
                  </p>

                  <ul className="mt-6 flex-1 space-y-2 font-body text-sm text-text-secondary">
                    <li className="flex items-center gap-2">
                      <Check size={16} className="text-success" />
                      {plan.max_screens} screen{plan.max_screens === 1 ? "" : "s"} at once
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={16} className="text-success" />
                      Up to {QUALITY_LABELS[plan.quality_cap]}
                    </li>
                    {plan.trial_label && (
                      <li className="flex items-center gap-2">
                        <Check size={16} className="text-success" />
                        {plan.trial_label} free trial
                      </li>
                    )}
                  </ul>

                  <div className="mt-8 space-y-2">
                    {isCurrentPlan ? (
                      <div className="rounded-md border border-primary/30 bg-primary/10 py-3 text-center font-ui text-sm font-bold uppercase tracking-wide text-primary">
                        Current Plan
                      </div>
                    ) : isPendingPlan ? (
                      <div className="rounded-md border border-border-light bg-surface-light px-3 py-3 text-center font-body text-sm text-text-secondary">
                        Switching to this plan
                        {currentSubscription?.current_period_ends_at &&
                          ` on ${new Date(currentSubscription.current_period_ends_at).toLocaleDateString()}`}
                      </div>
                    ) : currentSubscription ? (
                      <button
                        onClick={() => handleChangePlan(plan)}
                        disabled={changingSlug === plan.slug}
                        className={`w-full rounded-md py-3 font-ui text-sm font-bold uppercase tracking-wide transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                          isUpgrade
                            ? "bg-primary text-text-primary hover:bg-accent"
                            : "border border-border-light bg-surface-light text-text-primary hover:bg-surface-hover"
                        }`}
                      >
                        {changingSlug === plan.slug
                          ? "Updating…"
                          : isUpgrade
                            ? "Upgrade"
                            : "Downgrade"}
                      </button>
                    ) : !gateways.stripe && !gateways.paypal ? (
                      <div className="rounded-md border border-border-light bg-surface-light px-3 py-3 text-center font-body text-sm text-text-secondary">
                        Subscriptions are temporarily unavailable. Please check back soon.
                      </div>
                    ) : (
                      <>
                        {gateways.stripe && (
                          <button
                            onClick={() => handleSubscribe(plan, "stripe")}
                            disabled={checkoutKey === `${plan.slug}:stripe`}
                            className="w-full rounded-md bg-primary py-3 font-ui text-sm font-bold uppercase tracking-wide text-text-primary transition-colors duration-150 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {checkoutKey === `${plan.slug}:stripe` ? "Loading checkout…" : "Subscribe with Card"}
                          </button>
                        )}
                        {gateways.paypal && (
                          <button
                            onClick={() => handleSubscribe(plan, "paypal")}
                            disabled={checkoutKey === `${plan.slug}:paypal`}
                            className="w-full rounded-md border border-border-light bg-surface-light py-3 font-ui text-sm font-bold uppercase tracking-wide text-text-primary transition-colors duration-150 hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {checkoutKey === `${plan.slug}:paypal` ? "Redirecting…" : "Subscribe with PayPal"}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
