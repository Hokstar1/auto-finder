import type { Metadata } from "next";
import { Card, CardContent, SectionTag } from "@/components/ui";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_CONFIG.name} collects, uses, and protects your contact and enquiry information in The Gambia.`,
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_CONFIG.name}`,
    url: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-brand-gray py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-2">
          <SectionTag tone="red">Legal</SectionTag>
          <h1 className="font-display text-4xl font-extrabold italic uppercase text-brand-black">
            Privacy <span className="text-brand-red">Policy</span>
          </h1>
          <p className="text-xs text-brand-muted">Last updated: December 2026</p>
        </div>

        <Card surface="white" accentTop>
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-brand-black">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                1. Information We Collect
              </h2>
              <p className="text-brand-muted">
                When you submit an enquiry, a Request a Car form, or a rental request on{" "}
                {SITE_CONFIG.name}, we collect only the details you provide: name, phone /
                WhatsApp number, optional email address, preferred vehicle details, rental
                dates, pickup location, and messages.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                2. How We Use Your Information
              </h2>
              <p className="text-brand-muted">
                We use your contact details solely to respond to your vehicle enquiry,
                arrange inspections, confirm car rental bookings, and assist with vehicle
                sourcing across Banjul, Serrekunda, Brikama, and The Gambia. We never sell
                or rent your personal information to third parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                3. Data Security &amp; Access
              </h2>
              <p className="text-brand-muted">
                Submitted enquiries and rental requests are stored securely in Supabase
                with Row-Level Security enabled. Only authorized {SITE_CONFIG.name} admin
                accounts can view customer enquiries and booking details.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                4. Contact Us
              </h2>
              <p className="text-brand-muted">
                To request correction or deletion of your personal data, contact us at{" "}
                <strong className="text-brand-black">{SITE_CONFIG.email}</strong> or via
                WhatsApp at{" "}
                <strong className="text-brand-black">{SITE_CONFIG.phoneNumber}</strong>.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
