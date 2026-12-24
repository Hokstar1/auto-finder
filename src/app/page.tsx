import type { Metadata } from "next";
import {
  getFeaturedCars,
  getPublishedCarMakes,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/lib/site-config";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL, absoluteUrl } from "@/lib/seo";
import { MustangHero } from "@/components/home/MustangHero";
import { QuickSearchBar } from "@/components/home/QuickSearchBar";
import { FeaturedCarsSection } from "@/components/home/FeaturedCarsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhatsAppCtaBand } from "@/components/home/WhatsAppCtaBand";
import { JsonLd } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

/**
 * Returns canonical profile URLs (without tracking query parameters) for the
 * social networks that actually represent S&H Auto Finder.
 */
function getSocialProfiles(): string[] {
  return SOCIAL_LINKS.map((link) => {
    try {
      const url = new URL(link.href);
      if (
        !url.hostname.includes("instagram.com") &&
        !url.hostname.includes("tiktok.com")
      ) {
        return null;
      }
      return `${url.origin}${url.pathname.replace(/\/$/, "")}`;
    } catch {
      return null;
    }
  }).filter((url): url is string => Boolean(url));
}

export default async function HomePage() {
  const [settings, featuredCars, makes] = await Promise.all([
    getPublicSiteSettings(),
    getFeaturedCars(6),
    getPublishedCarMakes(),
  ]);

  const heroTagline = settings.hero_text?.tagline || SITE_CONFIG.tagline;
  const heroSubtitle =
    settings.hero_text?.subtitle || SITE_CONFIG.description;

  // Accurate organization schema: S&H connects buyers/renters with vehicle
  // sellers and owners; it does not claim dealership ownership, a street
  // address, ratings, or reviews.
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_CONFIG.name,
        url: SITE_URL,
        logo: absoluteUrl("/s&h-logo.png"),
        description:
          "S&H Auto Finder is a vehicle-finding and advertising connection service in The Gambia that connects buyers and renters with vehicle sellers and owners and helps customers source vehicles.",
        email: settings.email,
        telephone: settings.phone,
        areaServed: {
          "@type": "Country",
          name: "The Gambia",
        },
        sameAs: getSocialProfiles(),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_CONFIG.name,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <div className="overflow-x-clip">
      <JsonLd data={organizationSchema} />
      <MustangHero tagline={heroTagline} subtitle={heroSubtitle} />
      <QuickSearchBar makes={makes} />
      <FeaturedCarsSection
        cars={featuredCars}
        exchangeRates={settings.exchange_rates}
      />
      <HowItWorksSection />
      <WhyChooseSection />
      <TestimonialsSection testimonials={settings.testimonials} />
      <WhatsAppCtaBand
        whatsappNumber={settings.whatsapp_number}
        phoneNumber={settings.phone}
      />
    </div>
  );
}
