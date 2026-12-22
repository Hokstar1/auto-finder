import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/lib/public-data";
import { ContactPageClient } from "@/components/contact/ContactPageClient";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us & Request a Car",
  description:
    "Contact S&H Auto Finder in The Gambia via WhatsApp, phone, or email—or submit a Request a Car form for custom vehicle sourcing.",
  openGraph: {
    title: `Contact Us | ${SITE_CONFIG.name}`,
    description:
      "Get in touch on WhatsApp, call us, or request a specific car in Banjul, Serrekunda, and Brikama.",
    type: "website",
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    getPublicSiteSettings(),
  ]);

  const initialTab = params.type === "car_request" ? "car_request" : "contact";

  return <ContactPageClient settings={settings} initialTab={initialTab} />;
}
