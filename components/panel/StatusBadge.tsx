import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { OrderStatus } from "@/lib/panel/types";

const tones = {
  success: "bg-success text-success-ink",
  neutral: "bg-track text-body",
  info: "bg-info text-info-ink",
  warning: "bg-warning text-warning-ink",
  danger: "bg-danger text-danger-ink",
};

/** Color, dot and words together: the color alone never says it. */
export function StatusBadge({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-sm px-3 py-1 text-xs font-medium whitespace-nowrap",
        tones[tone],
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

const orderLooks: Record<OrderStatus, { tone: keyof typeof tones; label: string }> = {
  delivered: { tone: "success", label: "Teslim edildi" },
  shipped: { tone: "info", label: "Kargoda" },
  preparing: { tone: "neutral", label: "Hazırlanıyor" },
  cancelled: { tone: "danger", label: "İptal edildi" },
};

export function OrderBadge({ status }: { status: OrderStatus }) {
  const { tone, label } = orderLooks[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

/** Next to every heading whose figures are not the seller's own. */
export function SampleLabel() {
  return (
    <span className="rounded-sm bg-info px-2 py-0.5 text-2xs font-medium text-info-ink">Örnek</span>
  );
}
