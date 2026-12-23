import type { ReactNode } from "react";
import { WaveText } from "@/components/marketing/WaveText";
import { cx } from "@/lib/cx";
import styles from "./Headings.module.css";

export type PageHeadingProps = {
  eyebrow: string;
  /** Plain first half of the title. */
  title: string;
  /** Second half, in italics. */
  accent: string;
  /** Entrance of the italics, from the styles of the page. */
  accentClassName?: string;
  /** Drawing under the italics. Give it `data-underline`. */
  mark?: ReactNode;
  lead: string;
  align?: "start" | "center";
};

/**
 * The only h1 of a product page. Place it in the first `container-page`. The
 * title can be read from the first frame on, its words only settle.
 */
export function PageHeading({
  eyebrow,
  title,
  accent,
  accentClassName,
  mark,
  lead,
  align = "start",
}: PageHeadingProps) {
  const center = align === "center";

  return (
    <div className={cx(styles.page, center && cx(styles.center, "text-center"))}>
      <p className={cx("eyebrow", styles.label)}>{eyebrow}</p>
      {/* The width is in em of the title, so it breaks at the same word as in
          the design on every wide screen. */}
      <h1
        className={cx(
          "headline mt-4 text-display",
          center ? "mx-auto max-w-[10em]" : "max-w-[11.5em]",
        )}
      >
        <WaveText text={title} className={styles.first} />{" "}
        <WaveText as="em" text={accent} className={accentClassName}>
          {mark}
        </WaveText>
      </h1>
      <p
        className={cx(
          "mt-5 max-w-[35rem] text-base text-body md:mt-7",
          center ? "mx-auto text-balance" : "text-pretty",
        )}
      >
        <span className={styles.lead}>{lead}</span>
      </p>
    </div>
  );
}
