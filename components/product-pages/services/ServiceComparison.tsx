import type { ReactNode } from "react";
import { CheckIcon, ClockIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import { enterDelay } from "../shared/enterDelay";
import { CrossIcon } from "../shared/icons";
import type { ServiceDetails } from "./serviceDetails";
import styles from "./Services.module.css";

const classicLabel = "Klasik araçlarla";
const vendoraLabel = "Vendora ile";

/**
 * Pairs of "with classic tools" and "with Vendora". Every pair is one list
 * item, so it is read together. Two columns from 640px; below that the cells
 * stack and each one shows its own label.
 */
export function ServiceComparison({
  comparison,
  planned,
}: {
  comparison: ServiceDetails["comparison"];
  /** The service is not available yet: no check marks. */
  planned: boolean;
}) {
  return (
    <>
      {/* Each cell already names its side to screen readers. */}
      <div
        aria-hidden="true"
        className="mt-3 grid animate-fade-up grid-cols-2 gap-3 px-4 text-xs font-medium [--enter-delay:260ms] max-sm:hidden"
      >
        <span className="text-muted">{classicLabel}</span>
        <span className="pl-2">{vendoraLabel}</span>
      </div>
      <ul className={`${styles.comparison} mt-3 grid gap-3 md:gap-4`}>
        {comparison.map(({ classic, vendora }, index) => (
          <li
            key={classic}
            style={enterDelay(300 + index * 150)}
            className="grid gap-1 sm:grid-cols-2 sm:gap-3"
          >
            {/* Where the rail from the steps meets this row. */}
            <span aria-hidden="true" className={styles.knot} />
            <Cell
              label={classicLabel}
              icon={<CrossIcon className="mt-0.5 size-4 text-danger-ink" />}
              className="bg-fill text-body"
            >
              {classic}
            </Cell>
            <Cell
              label={vendoraLabel}
              icon={
                planned ? (
                  <ClockIcon className="mt-0.5 size-4 text-info-ink" />
                ) : (
                  <CheckIcon className="mt-0.5 size-4 text-success-ink" />
                )
              }
              className="bg-accent-soft font-medium text-ink"
            >
              {vendora}
            </Cell>
          </li>
        ))}
      </ul>
    </>
  );
}

function Cell({
  label,
  icon,
  className,
  children,
}: {
  label: string;
  icon: ReactNode;
  className: string;
  children: ReactNode;
}) {
  return (
    <p className={cx("flex gap-3 rounded-md p-4 text-ui", className)}>
      {icon}
      <span className="min-w-0 text-pretty">
        <span className="block text-2xs font-normal text-muted sm:sr-only">
          {label}
          <span className="sr-only">: </span>
        </span>
        {children}
      </span>
    </p>
  );
}
