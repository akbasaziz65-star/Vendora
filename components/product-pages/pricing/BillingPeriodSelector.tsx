import { cx } from "@/lib/cx";
import styles from "./Pricing.module.css";
import { yearlyDiscount } from "./pricingData";
import type { BillingPeriod } from "./pricingData";

const periods: readonly { value: BillingPeriod; label: string }[] = [
  { value: "monthly", label: "Aylık" },
  { value: "yearly", label: "Yıllık" },
];

const labelLayer = "col-start-1 row-start-1 transition-motion";

/**
 * Monthly or yearly prices, as two native radios. The browser keeps the state
 * and handles the arrow keys; Pricing.module.css shows the matching prices. It
 * works without JavaScript. Inside PlanStage, periodMotion.ts moves the pill
 * and sends light from here to the paid cards.
 */
export function BillingPeriodSelector({ className }: { className?: string }) {
  return (
    <div
      role="radiogroup"
      aria-label="Faturalandırma dönemi"
      data-switch=""
      className={cx(
        styles.switcher,
        "relative isolate flex w-fit max-w-full rounded-full border bg-card p-1",
        className,
      )}
    >
      {periods.map(({ value, label }) => (
        <label
          key={value}
          data-option={value}
          className={cx(
            styles.option,
            "group/period relative flex min-h-11 items-center gap-2 rounded-full px-5 text-ui font-medium",
          )}
        >
          <input
            type="radio"
            name="billing-period"
            value={value}
            defaultChecked={value === "monthly"}
            className="sr-only"
          />
          {/* Each option has a pill, so the right one shows in every state. */}
          <span
            aria-hidden="true"
            data-pill=""
            className="pointer-events-none invisible absolute inset-0 -z-10 rounded-full bg-ink group-has-checked/period:visible"
          />
          {/* Two copies crossfade while the pill moves. */}
          <span className="grid transition-motion motion-safe:group-active/period:scale-98">
            <span
              className={cx(
                labelLayer,
                "text-body group-hover/period:text-ink group-has-checked/period:opacity-0",
              )}
            >
              {label}
            </span>
            <span
              aria-hidden="true"
              className={cx(
                labelLayer,
                "text-white opacity-0 group-has-checked/period:opacity-100",
              )}
            >
              {label}
            </span>
          </span>
          {value === "yearly" && (
            <span className={cx(styles.discount, "rounded-full bg-success px-2 py-1 text-2xs font-medium whitespace-nowrap text-success-ink")}>
              {yearlyDiscount}
            </span>
          )}
        </label>
      ))}
    </div>
  );
}
