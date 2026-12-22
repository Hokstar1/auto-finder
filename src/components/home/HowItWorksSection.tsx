import { ClipboardCheck, KeyRound, MessageSquareText } from "lucide-react";
import { Card, CardContent, RacingDivider, SectionTag } from "@/components/ui";

const STEPS = [
  {
    number: "01",
    title: "Tell us what you want",
    description:
      "Browse our live listings or share your target car, year, and GMD budget by WhatsApp or our Request a Car form.",
    icon: MessageSquareText,
  },
  {
    number: "02",
    title: "We find it",
    description:
      "Our team sources from trusted sellers in The Gambia, inspects the vehicle thoroughly, and sends clear photos and details.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "You buy or rent",
    description:
      "Lock in a fair price with guidance on transfer paperwork—or pick up your rental car with zero hidden surprises.",
    icon: KeyRound,
  },
] as const;

/**
 * Home page "How It Works" 3-step section.
 */
export function HowItWorksSection() {
  return (
    <section className="bg-brand-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <SectionTag>Simple Process</SectionTag>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            How It <span className="text-brand-red">Works</span>
          </h2>
          <p className="text-sm text-brand-muted max-w-xl">
            Buying or renting a car in The Gambia should be straightforward, transparent, and
            stress-free.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.number} surface="gray" accentTop className="h-full">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="clip-slant-sm bg-brand-black px-3 py-1 font-display text-lg font-extrabold italic text-brand-white">
                      {step.number}
                    </span>
                    <Icon className="h-7 w-7 text-brand-red" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-bold italic uppercase text-brand-black">
                    {step.title}
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <RacingDivider className="pt-4" />
      </div>
    </section>
  );
}
