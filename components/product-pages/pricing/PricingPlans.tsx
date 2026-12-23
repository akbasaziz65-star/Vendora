import { cx } from "@/lib/cx";
import { BillingPeriodSelector } from "./BillingPeriodSelector";
import { changesWithPeriod, PlanCard } from "./PlanCard";
import { PlanStage } from "./PlanStage";
import styles from "./Pricing.module.css";
import { plans } from "./pricingData";

/**
 * Period selector and the three plan cards. The selector has to be inside
 * `styles.plans`: from there CSS shows the prices of the checked period.
 */
export function PricingPlans() {
  return (
    <PlanStage className={styles.plans}>
      <BillingPeriodSelector className="mx-auto mt-6" />
      {/* Fills the gap above the cards on wide screens. One SVG unit is one
          CSS pixel; periodMotion.ts draws the lines when light runs. */}
      <svg aria-hidden="true" data-circuit="" className={styles.circuit} fill="none">
        {plans.filter(changesWithPeriod).map((plan) => (
          <g key={plan.id} data-route={plan.id}>
            <path />
            <path />
            <circle r="3.5" />
          </g>
        ))}
      </svg>
      <ul
        className={cx(
          styles.deck,
          "mt-10 grid gap-4 lg:mt-0 lg:grid-cols-3 lg:gap-y-0",
        )}
      >
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </ul>
    </PlanStage>
  );
}
