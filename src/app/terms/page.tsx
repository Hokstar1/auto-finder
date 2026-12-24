import type { Metadata } from "next";
import { Card, CardContent, SectionTag } from "@/components/ui";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms of service for buying, sourcing, and renting vehicles through ${SITE_CONFIG.name} in The Gambia.`,
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: `Terms & Conditions | ${SITE_CONFIG.name}`,
    url: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="bg-brand-gray py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-2">
          <SectionTag tone="red">Legal</SectionTag>
          <h1 className="font-display text-4xl font-extrabold italic uppercase text-brand-black">
            Terms &amp; <span className="text-brand-red">Conditions</span>
          </h1>
          <p className="text-xs text-brand-muted">Last updated: December 2026</p>
        </div>

        <Card surface="white" accentTop>
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-brand-black">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                1. Car Agent &amp; Listing Accuracy
              </h2>
              <p className="text-brand-muted">
                {SITE_CONFIG.name} connects car buyers with sellers in The Gambia and
                strives to keep all vehicle specifications, photos, availability statuses,
                and GMD prices accurate. Because vehicles may be sold or reserved quickly,
                please confirm availability before visiting.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                2. Currency Conversion Estimates
              </h2>
              <p className="text-brand-muted">
                Base prices are quoted in Gambian Dalasi (GMD). Any USD or EUR figures
                shown on this website are reference estimates only for diaspora buyers.
                Final settlement prices are confirmed directly by {SITE_CONFIG.name}.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                3. Car Rental Requests
              </h2>
              <p className="text-brand-muted">
                Submitting a &ldquo;Request to Rent&rdquo; form does not constitute a
                final confirmed booking. Estimated totals are estimates only; final rental
                rates, deposit terms, ID verification, and pickup times are confirmed
                directly by {SITE_CONFIG.name}.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold italic uppercase">
                4. Vehicle Purchase &amp; Inspection
              </h2>
              <p className="text-brand-muted">
                Buyers are encouraged to inspect every vehicle in person (or request a
                live video walkthrough) and verify ownership documentation before
                completing final payment.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
