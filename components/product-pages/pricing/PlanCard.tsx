import type { CSSProperties } from "react";
import { CheckIcon } from "@/components/marketing/icons";
import { Reveal } from "@/components/marketing/Reveal";
import type { ButtonVariant } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { CrossIcon } from "../shared/icons";
import { PlanLink } from "./PlanLink";
import styles from "./Pricing.module.css";
import { planHighlights } from "./pricingData";
import type { Plan } from "./pricingData";

export function changesWithPeriod({ prices: { monthly, yearly } }: Plan) {
  return monthly.amount !== yearly.amount || monthly.unit !== yearly.unit;
}

/**
 * Card of one plan. Its five children are the five rows that the cards share
 * from 1024px on: name, audience, price, button, features. The drawing after
 * them lies over the card and takes no row.
 */
export function PlanCard({ plan }: { plan: Plan }) {
  const { id, name, audience, action, featured } = plan;
  // One filled button per surface: the free plan is the quiet choice.
  const variant: ButtonVariant = featured
    ? "onDark"
    : id === "free"
      ? "secondary"
      : "primary";

  return (
    <Reveal
      as="li"
      delay={50}
      data-plan={id}
      data-featured={featured ? "" : undefined}
      className={cx(
        styles.card,
        "relative grid min-w-0 content-start rounded-xl border p-5 md:p-7",
        featured
          ? "border-ink bg-ink text-white shadow-hero"
          : "bg-card",
      )}
    >
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-title font-semibold">{name}</h2>
        {featured && (
          <span className={cx(styles.recommended, "rounded-full bg-accent px-3 py-1 text-2xs font-medium text-ink")}>
            <span className={styles.word}>Önerilen</span>
          </span>
        )}
      </div>
      <p
        className={cx(
          "mt-2 text-sm",
          featured ? "text-on-dark-muted" : "text-muted",
        )}
      >
        {audience}
      </p>
      <PlanPrice plan={plan} />
      <div className="relative mt-6 self-start">
        <PlanLink label={action} variant={variant} fullWidth />
        {changesWithPeriod(plan) && (
          <span className={styles.months} aria-hidden="true" data-months="">
            {Array.from({ length: 12 }, (_, month) => (
              <span key={month} style={{ "--month": month } as CSSProperties} />
            ))}
          </span>
        )}
      </div>
      <ul
        className={cx(
          styles.features,
          "mt-6 grid content-start gap-3 border-t pt-5 text-sm",
          featured && "border-shell",
        )}
      >
        {planHighlights(plan).map(({ text, included }, index) => (
          <li
            key={text}
            style={{ "--order": index } as CSSProperties}
            className={cx("flex gap-3", !included && "text-muted")}
          >
            <span
              aria-hidden="true"
              className={cx(
                styles.mark,
                "grid size-5.5 shrink-0 place-items-center rounded-full",
                !included
                  ? "bg-fill text-muted"
                  : featured
                    ? "bg-accent text-ink"
                    : "bg-success text-success-ink",
              )}
            >
              {included ? (
                <CheckIcon className="size-3.5" strokeWidth="2.5" />
              ) : (
                <CrossIcon className="size-3.5" />
              )}
            </span>
            <span className="min-w-0">
              {!included && <span className="sr-only">Bu pakette yok: </span>}
              {text}
            </span>
          </li>
        ))}
      </ul>
      {changesWithPeriod(plan) && (
        // Light that runs down both edges when a new period arrives.
        <svg aria-hidden="true" fill="none" className={styles.runners}>
          <path data-runner="" />
          <path data-runner="" />
        </svg>
      )}
    </Reveal>
  );
}

/** Monthly and yearly price in one cell. The size follows the card width. */
function PlanPrice({ plan }: { plan: Plan }) {
  // The free price is the same, so it does not blink when the period changes.
  const same = !changesWithPeriod(plan);

  return (
    <div className={cx(styles.window, "@container mt-3 grid")}>
      {(same ? (["monthly"] as const) : (["monthly", "yearly"] as const)).map(
        (period) => (
          <p
            key={period}
            data-period={same ? undefined : period}
            className={cx(
              !same && styles.price,
              "col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-2",
            )}
          >
            <span className="text-[clamp(1.5rem,11.7cqi,2.5rem)] leading-[1.2] font-semibold whitespace-nowrap">
              {plan.prices[period].amount}
            </span>
            <span
              className={cx(
                "text-sm",
                plan.featured ? "text-on-dark-muted" : "text-muted",
              )}
            >
              {plan.prices[period].unit}
            </span>
          </p>
        ),
      )}
    </div>
  );
}
