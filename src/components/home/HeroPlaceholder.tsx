import { Car, KeyRound } from "lucide-react";
import { BrandLogo } from "@/components/layout";
import { ButtonLink, SectionTag } from "@/components/ui";

export interface HeroPlaceholderProps {
  tagline: string;
  subtitle: string;
}

/**
 * Step 5 Hero placeholder banner.
 * Replaced in Step 6 with the full-screen Mustang GT video & GSAP exploded-view hero.
 */
export function HeroPlaceholder({ tagline, subtitle }: HeroPlaceholderProps) {
  return (
    <section className="relative overflow-hidden bg-brand-black text-brand-white">
      {/* Diagonal racing stripe accents */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-brand-red/10 -skew-x-12 translate-x-16 lg:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-12 top-0 hidden h-full w-3 bg-brand-red -skew-x-12 lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8">
        <div className="max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLogo size="md" framed priority />
            <SectionTag tone="red">The Gambia&apos;s Trusted Car Agent</SectionTag>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold italic uppercase tracking-tight leading-[0.95]">
            {tagline}
          </h1>

          <p className="max-w-2xl text-sm sm:text-lg text-brand-white/80 leading-relaxed">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <ButtonLink href="/sale" variant="primary" size="lg">
              <Car className="h-5 w-5" aria-hidden="true" />
              Buy a Car
            </ButtonLink>
            <ButtonLink
              href="/rental"
              variant="outline"
              size="lg"
              className="border-brand-white text-brand-white hover:border-brand-red hover:text-brand-red"
            >
              <KeyRound className="h-5 w-5" aria-hidden="true" />
              Rent a Car
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
