import { Quote } from "lucide-react";
import { Card, CardContent, SectionTag } from "@/components/ui";
import type { TestimonialItem } from "@/types/database";

export interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

/**
 * Displays customer testimonials configured in Supabase `site_settings`.
 */
export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (!testimonials || testimonials.length === 0) return null;

  return (
    <section className="bg-brand-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <SectionTag>Client Stories</SectionTag>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Trusted by <span className="text-brand-red">Drivers &amp; Diaspora</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((item, idx) => (
            <Card key={`${item.name}-${idx}`} surface="gray" className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                <div className="space-y-3">
                  <Quote className="h-6 w-6 text-brand-red" aria-hidden="true" />
                  <p className="text-sm text-brand-black leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-brand-gray-border pt-3">
                  <p className="font-display text-lg font-bold italic uppercase text-brand-black">
                    {item.name}
                  </p>
                  <p className="text-xs font-medium text-brand-muted">{item.location}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
