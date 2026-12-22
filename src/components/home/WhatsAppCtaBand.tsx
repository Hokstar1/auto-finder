import { MessageCircle, Phone } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/site-config";
import { ButtonLink, SectionTag } from "@/components/ui";

export interface WhatsAppCtaBandProps {
  whatsappNumber: string;
  phoneNumber: string;
}

/**
 * High-contrast dark racing call-to-action band with WhatsApp and direct call CTAs.
 */
export function WhatsAppCtaBand({
  whatsappNumber,
  phoneNumber,
}: WhatsAppCtaBandProps) {
  const digits = whatsappNumber.replace(/\D/g, "");
  const waHref = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(
        "Hello S&H Auto Finder, I would like help finding or renting a car in The Gambia."
      )}`
    : buildWhatsAppUrl();

  return (
    <section className="relative overflow-hidden bg-brand-black text-brand-white py-12 sm:py-16">
      {/* Slanted red accent stripe */}
      <div
        className="pointer-events-none absolute -left-8 top-0 bottom-0 w-12 bg-brand-red -skew-x-12 opacity-90"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <SectionTag tone="red">Direct Agent Support</SectionTag>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase">
              Ready to buy, rent, or request a specific car?
            </h2>
            <p className="text-sm sm:text-base text-brand-white/80">
              Message S&amp;H Auto Finder directly on WhatsApp for fast availability checks,
              live videos, and inspection scheduling in The Gambia.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <ButtonLink href={waHref} variant="primary" size="lg" external>
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Chat on WhatsApp
            </ButtonLink>
            <ButtonLink
              href="/contact?type=car_request"
              variant="secondary"
              size="lg"
              className="border border-brand-white/25 hover:border-brand-red"
            >
              Request a Car
            </ButtonLink>
            <ButtonLink
              href={buildTelUrl(phoneNumber)}
              variant="outline"
              size="lg"
              external
              className="border-brand-white text-brand-white hover:border-brand-red hover:text-brand-red"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              Call
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
