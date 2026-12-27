import { Reveal } from "@/components/marketing/Reveal";
import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import { ago, money } from "@/lib/panel/format";
import type { Sale } from "@/lib/panel/types";
import { EmptyScene } from "./empty/EmptyScene";
import { productIcons } from "./icons";
import { RowGlow } from "./overview/RowGlow";
import styles from "./RecentSales.module.css";

const names = { web: "Web mağaza", marketplace: "Pazaryeri" };

export function RecentSales({ sales, now }: { sales: readonly Sale[]; now: Date }) {
  return (
    // A block of its own: on a phone the list is still far below the screen
    // when the ring comes into view.
    <Reveal className={cx(styles.sales, "mt-3")}>
      <h3 className="sr-only">Son satışlar</h3>
      {!sales.length && (
        <>
          <EmptyScene name="sales" size="sm" />
          <p className="mt-2 animate-fade-up text-center text-ui text-muted">Henüz satış yok</p>
        </>
      )}
      <ul className="grid gap-3">
        {sales.map(({ id, product, kind, channel, soldAt, amount }, i) => {
          const Icon = productIcons[kind];
          return (
            <li
              key={id}
              data-channel={channel}
              data-kind={kind}
              className={cx(styles.sale, "flex items-center gap-3")}
              style={order(i)}
            >
              <span
                className={cx(
                  styles.icon,
                  "grid size-11 shrink-0 place-items-center rounded-md",
                  channel === "web" ? "bg-accent" : "bg-dark text-white",
                )}
              >
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className={styles.mask}>
                  <span className={cx(styles.product, "block text-ui leading-snug font-medium")}>{product}</span>
                </span>
                <span className={cx(styles.detail, "block text-xs text-muted")}>
                  {names[channel]} · {ago(soldAt, now)}
                </span>
              </span>
              <span className={cx(styles.amount, "text-ui font-medium whitespace-nowrap")}>+{money(amount)}</span>
            </li>
          );
        })}
      </ul>
      <RowGlow rows="[data-channel]" className={styles.light} />
    </Reveal>
  );
}
