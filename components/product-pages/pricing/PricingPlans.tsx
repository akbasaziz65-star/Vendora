import { BillingPeriodSelector } from "./BillingPeriodSelector";
import { changesWithPeriod, PlanCard } from "./PlanCard";
import styles from "./Pricing.module.css";
import { plans } from "./pricingData";

/**
 * Period selector and the three plan cards. The selector has to be inside
 * `styles.plans`: from there CSS shows the prices of the checked period.
 */
export function PricingPlans() {
  return (
    <div className={styles.plans}>
      <BillingPeriodSelector className="mx-auto mt-6 animate-fade-up [--enter-delay:150ms]" />
      {/* Use the existing desktop gap. An SVG unit is one CSS pixel. */}
      <svg aria-hidden="true" className={styles.circuit} fill="none">
        {plans.filter(changesWithPeriod).map(plan => (
          <g key={plan.id} data-route={plan.id}>
            <path stroke="var(--color-accent)" strokeWidth="1.5" opacity=".65" />
            <circle r="3.5" fill="var(--color-accent)" />
          </g>
        ))}
      </svg>
      <ul className="mt-10 grid gap-4 lg:mt-0 lg:grid-cols-3 lg:gap-y-0">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </ul>
    </div>
  );
}
