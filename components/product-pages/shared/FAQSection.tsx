import { FAQAccordion } from "./FAQAccordion";
import type { FAQItem } from "./FAQAccordion";
import { SectionHeading } from "./SectionHeading";

/** Heading on the left, questions on the right; stacked below 1024px. */
export function FAQSection({
  id,
  title,
  accent,
  items,
}: {
  /** Id of the heading. */
  id: string;
  title: string;
  /** Second half of the title, in italics. */
  accent: string;
  items: readonly FAQItem[];
}) {
  return (
    <section aria-labelledby={id} className="container-page">
      <div className="grid gap-10 border-t py-section lg:grid-cols-[minmax(0,1fr)_minmax(0,37.25rem)] lg:gap-12">
        <SectionHeading id={id} eyebrow="Sık sorulanlar" title={title} accent={accent} />
        <FAQAccordion items={items} />
      </div>
    </section>
  );
}
