import type { ReactNode } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { cx } from "@/lib/cx";

export type PageCTAProps = {
  /** Id of the heading. */
  id: string;
  title: ReactNode;
  text: string;
  tone?: "light" | "dark";
  /** One or two ButtonLinks. On `dark` use the `onDark` variant. */
  children: ReactNode;
};

/**
 * Last section of a product page. Like FinalCTA on the home page it uses the
 * space below the section above and ends one gutter before the panel does.
 */
export function PageCTA({
  id,
  title,
  text,
  tone = "light",
  children,
}: PageCTAProps) {
  const dark = tone === "dark";

  return (
    <section aria-labelledby={id} className="container-page pb-gutter">
      <Reveal
        className={cx(
          "animate-fade-in rounded-xl px-5 py-[clamp(48px,5.6vw,80px)] text-center md:px-7",
          dark ? "bg-ink text-white" : "bg-card",
        )}
      >
        <h2
          id={id}
          className="headline animate-fade-up text-section [--enter-delay:80ms]"
        >
          {title}
        </h2>
        <p
          className={cx(
            "mt-6 animate-fade-up text-md text-balance [--enter-delay:140ms]",
            dark ? "text-on-dark-muted" : "text-body",
          )}
        >
          {text}
        </p>
        <div className="mx-auto mt-6 flex max-w-70 animate-fade-up flex-col gap-3 [--enter-delay:200ms] min-[30rem]:max-w-none min-[30rem]:flex-row min-[30rem]:justify-center">
          {children}
        </div>
      </Reveal>
    </section>
  );
}
