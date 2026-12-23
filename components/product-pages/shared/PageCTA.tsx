import type { ReactNode } from "react";
import { starPath } from "@/components/marketing/artParts";
import { WaveText } from "@/components/marketing/WaveText";
import { cx } from "@/lib/cx";
import { CTAScene } from "./CTAScene";
import styles from "./PageCTA.module.css";

export type PageCTAProps = {
  /** Id of the heading. */
  id: string;
  /** Plain first half of the title. */
  title: string;
  /** Second half, in italics. */
  accent: string;
  text: string;
  tone?: "light" | "dark";
  /** One or two links. The first one is the action that the panel answers to.
      On `dark` use the `onDark` variant. */
  children: ReactNode;
};

/**
 * Last section of a product page. Like FinalCTA on the home page it uses the
 * space below the section above and ends one gutter before the panel does.
 */
export function PageCTA({
  id,
  title,
  accent,
  text,
  tone = "light",
  children,
}: PageCTAProps) {
  const dark = tone === "dark";

  return (
    <section aria-labelledby={id} className="container-page pb-gutter">
      <CTAScene
        className={cx(
          styles.panel,
          "rounded-xl px-5 text-center md:px-7",
          dark ? "bg-ink text-white" : "bg-card",
        )}
      >
        {/* It hangs in the space above the title and takes none itself. */}
        <svg aria-hidden="true" viewBox="-48 0 96 64" className={styles.pendant}>
          <g data-pendant="">
            <path d="M0-40V33" stroke="currentColor" strokeWidth="1.4" opacity=".45" />
            <g transform="translate(0 46)">
              <path d={starPath} fill="var(--color-accent)" stroke="currentColor"
                strokeWidth="1.8" strokeLinejoin="round" />
            </g>
          </g>
        </svg>
        <h2 id={id} className="headline text-section text-balance">
          <WaveText text={title} className={styles.first} />{" "}
          <WaveText as="em" text={accent} className={styles.second} />
        </h2>
        <p
          className={cx(
            "mt-6 text-md text-balance",
            dark ? "text-on-dark-muted" : "text-body",
          )}
        >
          {text}
        </p>
        <div
          data-actions=""
          className="mx-auto mt-6 flex max-w-70 flex-col gap-3 min-[30rem]:max-w-none min-[30rem]:flex-row min-[30rem]:justify-center"
        >
          {children}
        </div>
        <svg aria-hidden="true" data-stroke="" className={styles.stroke}>
          <path data-glow="" /><path data-glow="" />
          <path data-line="" />
          <path data-tip="" /><path data-tip="" />
        </svg>
      </CTAScene>
    </section>
  );
}
