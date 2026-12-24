import { cx } from "@/lib/cx";
import { ago, money } from "@/lib/panel/format";
import type { Sale } from "@/lib/panel/types";
import { productIcons } from "./icons";

const names = { web: "Web mağaza", marketplace: "Pazaryeri" };

export function RecentSales({ sales, now }: { sales: readonly Sale[]; now: Date }) {
  return (
    <>
      <h3 className="sr-only">Son satışlar</h3>
      {!sales.length && <p className="mt-3 text-center text-ui text-muted">Henüz satış yok</p>}
      <ul className="stagger mt-3 grid gap-3">
        {sales.map(({ id, product, kind, channel, soldAt, amount }) => {
          const Icon = productIcons[kind];
          return (
            <li key={id} className="flex animate-fade-up items-center gap-3">
              <span
                className={cx(
                  "grid size-11 shrink-0 place-items-center rounded-md",
                  channel === "web" ? "bg-accent" : "bg-dark text-white",
                )}
              >
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-ui leading-snug font-medium">{product}</span>
                <span className="block text-xs text-muted">
                  {names[channel]} · {ago(soldAt, now)}
                </span>
              </span>
              <span className="text-ui font-medium whitespace-nowrap">+{money(amount)}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
