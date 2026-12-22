import { ButtonLink, SectionTag } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-brand-gray px-4 py-16">
      <div className="max-w-lg text-center space-y-5">
        <SectionTag tone="red">Error 404</SectionTag>
        <h1 className="font-display text-5xl sm:text-6xl font-extrabold italic uppercase text-brand-black">
          Page <span className="text-brand-red">Not Found</span>
        </h1>
        <p className="text-sm sm:text-base text-brand-muted">
          The page or vehicle listing you are looking for may have been sold, removed, or
          moved. Browse our latest cars below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <ButtonLink href="/" variant="primary" size="md">
            Back Home
          </ButtonLink>
          <ButtonLink href="/sale" variant="secondary" size="md">
            Cars for Sale
          </ButtonLink>
          <ButtonLink href="/rental" variant="outline" size="md">
            Car Rentals
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
