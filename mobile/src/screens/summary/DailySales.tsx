import { useState } from "react";
import bars from "@/components/panel/Bars.module.css";
import { cx } from "@/lib/cx";
import { money, shortDate, weekday } from "@/lib/panel/format";
import type { WeeklySummary } from "@/lib/panel/types";
import { Card } from "~/ui/kit";

const names = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const thousands = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

/** One bar per day, the best one dark. The figure stands on the best day until another is tapped. */
export function DailySales({ days }: { days: WeeklySummary["days"] }) {
  const most = Math.max(0, ...days.map(({ total }) => total));
  const best = days.findIndex(({ total }) => total === most);
  const [tapped, setTapped] = useState<number>();
  const chosen = tapped ?? best;
  return (
    <Card className="mt-4.5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-md font-semibold">Günlük satış</h2>
        <p className="text-2xs text-muted">bin ₺</p>
      </div>
      {most > 0 ? (
        <ol className="mt-2 flex h-56 items-stretch">
          {days.map(({ date, total }, index) => (
            <li key={date.getTime()} className="min-w-0 flex-1">
              <button
                type="button"
                aria-label={`${shortDate(date)}: ${money(total)}`}
                onClick={() => setTapped(index)}
                className="flex size-full flex-col rounded-sm"
              >
                <span className="flex w-full flex-1 flex-col justify-end border-b border-on-dark-muted px-1 pt-9">
                  <span className="relative block" style={{ height: `${(total / most) * 100}%` }}>
                    <span
                      style={{ "--enter-delay": `${index * 40}ms` } as React.CSSProperties}
                      className={cx(bars.up, "block h-full rounded-t-sm", index === best ? "bg-ink" : "bg-accent")}
                    />
                    {index === chosen && (
                      <span className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-sm bg-ink px-2 py-1 text-2xs font-semibold whitespace-nowrap text-white">
                        ₺{thousands.format(total / 1000)} bin
                      </span>
                    )}
                  </span>
                </span>
                <span className="mt-2 block w-full text-center text-2xs text-muted">{names[weekday(date)]}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-ui text-muted">Bu yedi günde satış yok.</p>
      )}
    </Card>
  );
}
