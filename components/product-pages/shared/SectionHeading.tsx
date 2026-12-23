import type { ReactNode } from "react";
import { Reveal } from "@/components/marketing/Reveal";

export type SectionHeadingProps = {
  /** For `aria-labelledby` of the section. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  text?: string;
  className?: string;
};

/** Label, serif h2 and an optional line of text, revealed on scroll. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  text,
  className,
}: SectionHeadingProps) {
  return (
    <div className={className}>
      <Reveal className="stagger">
        <p className="eyebrow animate-fade-up">{eyebrow}</p>
        <h2 id={id} className="headline mt-3 animate-fade-up text-section">
          {title}
        </h2>
        {text && (
          <p className="mt-5 max-w-[35rem] animate-fade-up text-md text-pretty text-body">
            {text}
          </p>
        )}
      </Reveal>
    </div>
  );
}
