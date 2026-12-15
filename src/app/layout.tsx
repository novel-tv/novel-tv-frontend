import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/brand";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Metadata } from "next";
import { Bebas_Neue, Roboto_Condensed, Roboto, Permanent_Marker } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EmailVerificationBanner } from "@/components/layout/EmailVerificationBanner";
import { MaintenanceBanner } from "@/components/layout/MaintenanceBanner";
import { GoogleAnalytics } from "@/components/layout/GoogleAnalytics";
import { AuthProvider } from "@/lib/auth-context";
import { FavoritesProvider } from "@/lib/favorites-context";
import { NotificationsProvider } from "@/lib/notifications-context";
import { fetchSiteSettings } from "@/lib/site-settings";
import { fetchIntegrationSettings } from "@/lib/integration-settings";
import "./globals.css";

const fontHeading = Bebas_Neue({
  variable: "--font-heading",
  weight: "400",
  subsets: ["latin"],
});

const fontUi = Roboto_Condensed({
  variable: "--font-ui",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const fontBody = Roboto({
  variable: "--font-body",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const fontAccent = Permanent_Marker({
  variable: "--font-accent",
  weight: "400",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchSiteSettings();
  const integrationSettings = await fetchIntegrationSettings();
  const favicon = settings.favicon_url ?? "/favicon.png";

  const defaultTitle = `${SITE_NAME} — Stream Different. No Limits.`;

  return {
    metadataBase: new URL(SITE_URL),
    // Pages set just their own name ("Pricing"); the template adds the brand.
    title: { default: defaultTitle, template: `%s | ${SITE_NAME}` },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: defaultTitle,
      description: SITE_DESCRIPTION,
      locale: "en_US",
      images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: SITE_DESCRIPTION,
      images: ["/images/og-default.png"],
    },
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
    // WordPress-style "discourage search engines" — it's a signal, not an
    // enforced block, so a determined crawler can still ignore it.
    robots: settings.discourage_search_engines
      ? { index: false, follow: false }
      : undefined,
    // Next's built-in support for Search Console's "HTML tag" verification
    // method — renders <meta name="google-site-verification" content="...">
    // in <head> when set, nothing at all when not.
    verification: integrationSettings.google_search_console_verification
      ? { google: integrationSettings.google_search_console_verification }
      : undefined,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const siteSettings = await fetchSiteSettings();
  const integrationSettings = await fetchIntegrationSettings();

  return (
    <html
      lang="en"
      className={`${fontHeading.variable} ${fontUi.variable} ${fontBody.variable} ${fontAccent.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-text-primary font-body">
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/images/sync-logo-2x.png`,
              contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@lets-sync.com" },
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
          ]}
        />
        <GoogleAnalytics measurementId={integrationSettings.google_analytics_id} />
        <AuthProvider>
          <FavoritesProvider>
            <NotificationsProvider>
              <MaintenanceBanner
                text={siteSettings.maintenance_banner_text}
                isVisible={siteSettings.maintenance_banner_is_visible}
              />
              <Header logoUrl={siteSettings.logo_url} />
              <EmailVerificationBanner />
              <main className="flex-1">{children}</main>
              <Footer siteSettings={siteSettings} />
            </NotificationsProvider>
          </FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
