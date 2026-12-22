import { BadgeDollarSign, FileCheck2, ShieldCheck, Users } from "lucide-react";
import { Card, CardContent, SectionTag } from "@/components/ui";

const PILLARS = [
  {
    title: "Trusted Sellers",
    description:
      "We work directly with vetted local owners and reputable dealers across Banjul, Serrekunda, and Brikama.",
    icon: Users,
  },
  {
    title: "Verified Cars",
    description:
      "Every vehicle is checked for mechanical health, AC performance, mileage honesty, and real condition photos.",
    icon: ShieldCheck,
  },
  {
    title: "Fair Prices",
    description:
      "Clear GMD pricing with optional USD/EUR estimates for diaspora buyers—no inflated agent markups.",
    icon: BadgeDollarSign,
  },
  {
    title: "Guidance with Paperwork",
    description:
      "We help verify ownership documents, receipts, and transfer steps so your purchase is safe and legal.",
    icon: FileCheck2,
  },
] as const;

/**
 * Home page "Why Choose S&H" value proposition section.
 */
export function WhyChooseSection() {
  return (
    <section className="bg-brand-gray py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <SectionTag tone="red">The S&amp;H Standard</SectionTag>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Why Choose <span className="text-brand-red">S&amp;H Auto Finder</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} surface="white" interactive accentTop>
                <CardContent className="p-5 space-y-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center bg-brand-black text-brand-white clip-slant-sm">
                    <Icon className="h-5 w-5 text-brand-red" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold italic uppercase text-brand-black">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
