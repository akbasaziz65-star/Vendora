import Link from "next/link";
import { getSeller } from "@/lib/panel/session";
import { AccountMenu } from "./AccountMenu";
import { BellIcon, StarIcon } from "./icons";
import { panelRoutes } from "./navigation";

/** Upper right corner of every page of the panel. */
export async function HeaderActions({ compact }: { compact?: boolean }) {
  const { fullName, storeName } = await getSeller();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={panelRoutes.assistant}
        className="group/ai raise press flex min-h-12 items-center gap-2 rounded-full bg-accent pr-4 pl-2 text-sm font-medium whitespace-nowrap"
      >
        <span className="grid size-8 place-items-center rounded-full bg-dark text-accent">
          <StarIcon className="size-3.5 transition-motion motion-safe:group-hover/ai:scale-125 motion-safe:group-hover/ai:rotate-90" />
        </span>
        Vendora AI
      </Link>
      <Link
        href={panelRoutes.alerts}
        aria-label="Uyarılar"
        className="group/bell raise press grid size-12 shrink-0 place-items-center rounded-full bg-card"
      >
        <BellIcon className="size-4.5 origin-top transition-motion motion-safe:group-hover/bell:rotate-12" />
      </Link>
      <AccountMenu name={fullName} storeName={storeName} compact={compact} />
    </div>
  );
}
