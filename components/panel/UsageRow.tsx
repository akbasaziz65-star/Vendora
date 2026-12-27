import { cx } from "@/lib/cx";
import { Metric } from "./Metric";
import { ProgressBar } from "./ProgressBar";

export function UsageRow({ name, used, limit, unit }: { name: string; used: number; limit: number; unit: string }) {
  const left = Math.max(0, limit - used);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <h3 className="font-medium">{name}</h3>
        <p className="text-muted"><strong className="text-ink"><Metric value={String(used)} delay={260} /></strong> / {limit}</p>
      </div>
      <ProgressBar used={used} limit={limit} className="mt-2" />
      <p className={cx("mt-2 text-xs", left ? "text-muted" : "text-warning-ink")}>
        {left ? `Kalan: ${left} ${unit}` : `Paketindeki ${unit} hakkı dolu`}
      </p>
    </div>
  );
}
