import { WaveText } from "@/components/marketing/WaveText";
import { cx } from "@/lib/cx";
import { HeadingScene } from "./HeadingScene";
import styles from "./Headings.module.css";

export type SectionHeadingProps = {
  /** For `aria-labelledby` of the section. */
  id: string;
  eyebrow: string;
  /** Plain first half of the title. */
  title: string;
  /** Second half, in italics. */
  accent: string;
  text?: string;
  className?: string;
};

/**
 * Label, serif h2 and an optional line of text. It moves like the headings of
 * the home page: words rise one by one, the italics unfold, and the letters
 * answer to the pointer. A light runs along the divider above it once.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  accent,
  text,
  className,
}: SectionHeadingProps) {
  return (
    <HeadingScene className={cx(styles.section, className)}>
      <i aria-hidden="true" className={styles.light} />
      <p className={cx("eyebrow", styles.label)}>{eyebrow}</p>
      <h2 id={id} className="headline mt-3 text-section">
        <WaveText text={title} className={styles.first} />{" "}
        <WaveText as="em" text={accent} className={styles.second} />
      </h2>
      {text && (
        <p className={cx("mt-5 max-w-[35rem] text-md text-pretty text-body", styles.text)}>
          {text}
        </p>
      )}
    </HeadingScene>
  );
}
