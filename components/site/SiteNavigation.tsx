"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
} from "react";
import { SlidingIndicator } from "@/components/ui/SlidingIndicator";
import { cx } from "@/lib/cx";
import { createLiquidLens } from "./liquidLens";
import { mainNavigation } from "./navigation";
import { useRouteIndicator } from "./useRouteIndicator";

const labelLayer = "col-start-1 row-start-1 transition-motion";

/** The white pill menu in the middle of the desktop header. */
export function SiteNavigation({
  className,
  ...props
}: Omit<ComponentPropsWithRef<"nav">, "children">) {
  const pathname = usePathname();
  const list = useRouteIndicator(pathname);
  const lensNode = useRef<HTMLSpanElement>(null);
  const lens = useRef<ReturnType<typeof createLiquidLens>>(null);

  useEffect(() => {
    if (!lensNode.current) return;
    const controller = createLiquidLens(lensNode.current);
    lens.current = controller;
    return () => {
      controller.destroy();
      lens.current = null;
    };
  }, []);

  // The header stays when the page changes. The dark pill then takes over from
  // the lens; on top of each other the two would cancel out.
  useLayoutEffect(() => {
    lens.current?.clear();
  }, [pathname]);

  return (
    <nav
      aria-label="Ana menü"
      {...props}
      className={cx("relative isolate rounded-full border bg-card p-1", className)}
      onPointerLeave={() => lens.current?.release()}
      onPointerCancel={() => lens.current?.release()}
    >
      <ul ref={list} className="isolate flex gap-1">
        {mainNavigation.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  lens.current?.cover(event.currentTarget, event.clientX);
                }
              }}
              aria-current={pathname === href ? "page" : undefined}
              // 38px pill as designed; ::after extends the hit area to 48px.
              className="group/nav relative flex h-9.5 items-center rounded-full px-4 text-ui whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1.25 forced-colors:aria-[current=page]:underline"
            >
              <SlidingIndicator className="text-ink group-aria-[current=page]/nav:visible" />
              {/* Two labels crossfade while the pill moves, so the text stays
                  readable. The heavier one also reserves the width. */}
              <span className="grid justify-items-center transition-motion motion-safe:group-active/nav:scale-98">
                <span
                  className={cx(
                    labelLayer,
                    "text-body group-hover/nav:text-ink group-aria-[current=page]/nav:opacity-0",
                  )}
                >
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    labelLayer,
                    "font-medium text-white opacity-0 group-aria-[current=page]/nav:opacity-100",
                  )}
                >
                  {label}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <span
        ref={lensNode}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0 z-10 bg-white mix-blend-difference forced-colors:hidden"
      />
    </nav>
  );
}
