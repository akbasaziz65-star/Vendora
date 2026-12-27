"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { order } from "@/components/marketing/service-previews/order";
import { useRouteIndicator } from "@/components/site/useRouteIndicator";
import { SlidingIndicator } from "@/components/ui/SlidingIndicator";
import { signOut } from "@/lib/authActions";
import { cx } from "@/lib/cx";
import { LogoutIcon } from "./icons";
import { panelNavigation, panelRoutes, type Counter } from "./navigation";
import styles from "./PanelFrame.module.css";

const row = cx(
  styles.row,
  "hover-fill press flex min-h-12 w-full items-center gap-4 rounded-md px-4 text-left text-sm font-medium text-on-dark [--hover-fill:var(--color-dark)]",
  "lg:group-data-narrow/frame:justify-center lg:group-data-narrow/frame:px-0",
);
const counted: Record<Counter, string> = {
  queue: "iş onayını bekliyor",
  alerts: "yeni uyarı",
};

/** Ring around the icon while the server prepares the page. Quick pages never show it. */
function Fetching() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" data-pending={pending || undefined} className={styles.fetching} />;
}

export function SidebarNavigation({
  id,
  counters,
  narrow,
  className,
}: {
  id: string;
  counters: Record<Counter, number>;
  narrow: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const list = useRouteIndicator(pathname);

  return (
    <nav id={id} aria-label="Panel menüsü" className={cx("mt-7 flex grow flex-col", className)}>
      <ul ref={list} className={cx(styles.menu, "isolate flex grow flex-col gap-1")}>
        {panelNavigation.map(({ label, href, icon: Icon, counter, lower }, index) => {
          const count = counter ? counters[counter] : 0;
          return (
            <li key={href} style={order(index)} className={cx("relative", lower && "lg:mt-auto lg:pt-5")}>
              <Link
                href={href}
                title={narrow ? label : undefined}
                // A product belongs to the list it was opened from.
                aria-current={pathname === href || (href === panelRoutes.listings && pathname.startsWith(`${href}/`)) ? "page" : undefined}
                className={cx(row, "group/item aria-[current=page]:text-ink forced-colors:aria-[current=page]:underline")}
              >
                <SlidingIndicator className="text-accent group-aria-[current=page]/item:visible [&>:first-child]:rounded-md [&>:last-child]:rounded-md" />
                <Icon className="size-5" />
                <Fetching />
                <span className={styles.label}>{label}</span>
                {count > 0 && (
                  <span
                    key={count}
                    className={cx(
                      styles.badge,
                      "ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-warning px-2 text-2xs font-semibold text-ink lg:group-data-narrow/frame:absolute lg:group-data-narrow/frame:-top-1 lg:group-data-narrow/frame:-right-1 lg:group-data-narrow/frame:h-5 lg:group-data-narrow/frame:min-w-5 lg:group-data-narrow/frame:px-1",
                    )}
                  >
                    {count}
                    <span className="sr-only"> {counter && counted[counter]}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        <li style={order(panelNavigation.length)}>
          <form action={signOut} data-sign-out="">
            <button type="submit" title={narrow ? "Çıkış yap" : undefined} className={row}>
              <LogoutIcon className="size-5" />
              <span className={styles.label}>Çıkış yap</span>
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
