import { cx } from "@/lib/cx";
import type { ServiceStatus } from "./servicesData";

const looks: Record<ServiceStatus, { label: string; colors: string }> = {
  core: { label: "Çekirdek", colors: "bg-ink text-white" },
  ai: { label: "Yapay zekâ", colors: "bg-info text-info-ink" },
  soon: { label: "Yakında", colors: "bg-track text-body" },
};

/** Status of a service in words; the color only supports them. */
export function ServiceBadge({ status }: { status: ServiceStatus }) {
  const { label, colors } = looks[status];

  return (
    <span
      className={cx(
        "rounded-full px-3 py-1 text-2xs font-medium whitespace-nowrap",
        colors,
      )}
    >
      {label}
    </span>
  );
}
