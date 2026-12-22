import {
  getFeaturedCars,
  getPublishedCarMakes,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { SITE_CONFIG } from "@/lib/site-config";
import { MustangHero } from "@/components/home/MustangHero";
import { QuickSearchBar } from "@/components/home/QuickSearchBar";
import { FeaturedCarsSection } from "@/components/home/FeaturedCarsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhatsAppCtaBand } from "@/components/home/WhatsAppCtaBand";
import { JsonLd } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredCars, makes] = await Promise.all([
    getPublicSiteSettings(),
    getFeaturedCars(6),
    getPublishedCarMakes(),
  ]);

  const heroTagline = settings.hero_text?.tagline || SITE_CONFIG.tagline;
  const heroSubtitle =
    settings.hero_text?.subtitle || SITE_CONFIG.description;

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: SITE_CONFIG.name,
    description: heroSubtitle,
    url: SITE_CONFIG.siteUrl,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Serrekunda",
      addressCountry: "GM",
    },
    areaServed: ["Banjul", "Serrekunda", "Brikama", "The Gambia"],
    openingHours: settings.opening_hours,
  };

  return (
    <div className="overflow-x-clip">
      <JsonLd data={localBusinessSchema} />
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
