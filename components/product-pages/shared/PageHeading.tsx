import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type PageHeadingProps = {
  eyebrow: string;
  /** Plain first half, `<em>` second half. */
  title: ReactNode;
  lead: string;
  align?: "start" | "center";
};

/** The only h1 of a product page. Place it in the first `container-page`. */
export function PageHeading({
  eyebrow,
  title,
  lead,
  align = "start",
}: PageHeadingProps) {
  const center = align === "center";

  return (
    <div className={cx("stagger", center && "text-center")}>
      <p className="eyebrow animate-fade-up">{eyebrow}</p>
      {/* The width is in em of the title, so it breaks at the same word as in
          the design on every wide screen. */}
      <h1
        className={cx(
          "headline mt-4 animate-rise text-display",
          center ? "mx-auto max-w-[10em]" : "max-w-[11.5em]",
        )}
      >
        {title}
      </h1>
      <p
        className={cx(
          "mt-5 max-w-[35rem] animate-fade-up text-base text-body md:mt-7",
          center ? "mx-auto text-balance" : "text-pretty",
        )}
      >
        {lead}
      </p>
    </div>
  );
}
