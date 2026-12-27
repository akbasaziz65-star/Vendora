import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import { money, shortDate, weekday } from "@/lib/panel/format";
import type { WeeklySummary } from "@/lib/panel/types";
import bars from "../Bars.module.css";

const names = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const thousands = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

/** One bar per day. The best day is dark and carries its figure. */
export function DailySales({ days }: { days: WeeklySummary["days"] }) {
  const most = Math.max(...days.map(({ total }) => total), 1);
  return (
    <Card padding="sm">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-title">Günlük satış</h2>
        <p className="text-xs text-muted">bin ₺</p>
      </div>
      <ol className={cx(bars.week, "mt-4 flex h-56 items-stretch gap-2 sm:gap-4")}>
        {days.map(({ date, total }, index) => {
          const best = total === most;
          return (
            <li
              key={date.getTime()}
              title={`${shortDate(date)}: ${money(total)}`}
              style={{ "--enter-delay": `${300 + index * 55}ms` } as React.CSSProperties}
              className="group/day flex min-w-0 flex-1 flex-col"
            >
              <div aria-hidden="true" className="relative flex flex-1 flex-col justify-end border-b border-decor pt-9">
                <div className="relative" style={{ height: `${(total / most) * 100}%` }}>
                  <div className={cx(bars.up, "h-full rounded-t-sm", best ? "bg-dark" : "bg-accent")} />
                  <span
                    className={cx(
                      "absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-sm px-2 py-1 text-2xs font-medium whitespace-nowrap transition-motion",
                      best ? cx(bars.tip, "bg-dark text-white") : "translate-y-1 bg-track text-ink opacity-0 group-hover/day:translate-y-0 group-hover/day:opacity-100",
                    )}
                  >
                    {thousands.format(total / 1000)}
                  </span>
                </div>
              </div>
              <span aria-hidden="true" className="mt-2 text-center text-xs text-muted">{names[weekday(date)]}</span>
              <span className="sr-only">{shortDate(date)}: {money(total)}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
