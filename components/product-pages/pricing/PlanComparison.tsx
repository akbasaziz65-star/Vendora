import type { ReactNode } from "react";
import { CheckIcon } from "@/components/marketing/icons";
import { Reveal } from "@/components/marketing/Reveal";
import { ServiceBadge } from "@/components/marketing/ServiceBadge";
import { cx } from "@/lib/cx";
import { CrossIcon } from "../shared/icons";
import { enterDelay } from "../shared/enterDelay";
import { SectionHeading } from "../shared/SectionHeading";
import styles from "./Pricing.module.css";
import { TableLight } from "./TableLight";
import { features, formatLimit, plans } from "./pricingData";
import type { FeatureValue } from "./pricingData";

const cell = "px-1 max-md:text-center md:px-5";

/** All plans in one table, from the same data as the cards. */
export function PlanComparison() {
  return (
    <section aria-labelledby="comparison-title" className="container-page">
      <div className="border-t py-section">
        <SectionHeading
          id="comparison-title"
          eyebrow="Karşılaştır"
          title="Paketler"
          accent="yan yana."
        />
        {/* `clip` rounds the corners and, unlike `hidden`, keeps the sticky
            plan names working on phones. */}
        <Reveal
          delay={50}
          className={cx(
            styles.board,
            "relative mt-10 overflow-clip rounded-lg bg-card lg:mt-12",
          )}
        >
          <table
            role="table"
            className={cx(styles.table, "w-full table-fixed text-left text-sm")}
          >
            <caption className="sr-only">
              Ücretsiz, Başlangıç ve Pro paketlerinin karşılaştırması
            </caption>
            <thead role="rowgroup">
              <tr role="row">
                <th
                  role="columnheader"
                  scope="col"
                  className={cx(
                    styles.corner,
                    cell,
                    "py-5 text-ui font-semibold md:w-2/5",
                  )}
                >
                  Özellik
                </th>
                {plans.map(({ id, name, featured }) => (
                  <th
                    key={id}
                    data-plan={id}
                    role="columnheader"
                    scope="col"
                    className={cx(
                      cell,
                      "py-4 text-xs font-semibold md:py-5 md:text-ui",
                      featured && "bg-accent-soft",
                    )}
                  >
                    <span className={styles.column}>{name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {features.map(({ id, label, values }, index) => (
                <tr
                  key={id}
                  role="row"
                  className="border-t"
                  style={enterDelay(90 + index * 50)}
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className={cx(
                      cell,
                      "font-medium max-md:px-4 max-md:pt-4 max-md:pb-1 md:py-4",
                    )}
                  >
                    <span className={styles.value}>{label}</span>
                  </th>
                  {plans.map((plan) => (
                    <td
                      key={plan.id}
                      data-plan={plan.id}
                      role="cell"
                      className={cx(
                        cell,
                        "py-3 md:py-4",
                        plan.featured && "bg-accent-soft font-medium",
                      )}
                    >
                      <span className={styles.value}>
                        <Value value={values[plan.id]} />
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <TableLight />
        </Reveal>
      </div>
    </section>
  );
}

/** Every state is written out; the icon only makes the column easy to scan. */
function Value({ value }: { value: FeatureValue }): ReactNode {
  if (typeof value === "number") return formatLimit(value);

  switch (value) {
    case true:
      return (
        <State
          icon={<CheckIcon className={cx(styles.drawn, "size-4 text-success-ink")} />}
        >
          Var
        </State>
      );
    case false:
      return (
        <State
          icon={<CrossIcon className={cx(styles.drawn, "size-4")} />}
          className="font-normal text-body"
        >
          Yok
        </State>
      );
    case "soon":
      return <ServiceBadge status="soon" />;
    case "email":
      return "E-posta";
    case "priority":
      return "Öncelikli";
  }
}

function State({
  icon,
  className,
  children,
}: {
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cx("inline-flex items-center gap-1", className)}>
      {icon}
      {children}
    </span>
  );
}
