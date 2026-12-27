"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { LogoLink } from "@/components/site/Logo";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { cx } from "@/lib/cx";
import { prefersReducedMotion } from "@/lib/motion";
import { CollapseIcon } from "./icons";
import { panelRoutes, wayBetween, type Way } from "./navigation";
import styles from "./PanelFrame.module.css";
import { usePanel } from "./PanelState";
import { sidebarCookie } from "./sidebarCookie";
import { SidebarNavigation } from "./SidebarNavigation";

/**
 * Sidebar and light surface. They stay while the page changes. Below `lg` the
 * same menu opens from a button; that is a stopgap until the phone design.
 */
export function PanelFrame({
  narrowAtStart,
  children,
}: {
  narrowAtStart: boolean;
  children: ReactNode;
}) {
  const { drafts, alerts } = usePanel();
  const pathname = usePathname();
  const surface = useRef<HTMLDivElement>(null);
  const before = useRef<number>(undefined);
  const top = useRef<number>(undefined);
  const [narrow, setNarrow] = useState(narrowAtStart);
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  /** Only tells the entrance of the new page from which side to come. */
  const [way, setWay] = useState<Way>("down");

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setWay(wayBetween(lastPathname, pathname));
    setOpen(false);
  }

  function toggle() {
    before.current = surface.current?.getBoundingClientRect().left;
    setNarrow(!narrow);
    document.cookie = `${sidebarCookie}=${narrow ? "wide" : "narrow"}; path=/panel; max-age=31536000; samesite=lax`;
  }

  // The new width applies at once. What moves is only the edge of the surface.
  useLayoutEffect(() => {
    const node = surface.current;
    if (!node || before.current === undefined) return;
    const distance = before.current - node.getBoundingClientRect().left;
    before.current = undefined;
    if (!distance || prefersReducedMotion()) return;
    node.getAnimations().forEach((animation) => animation.cancel());
    node.animate(
      distance > 0
        ? [{ clipPath: `inset(0 0 0 ${distance}px round 28px)` }, { clipPath: "inset(0 round 28px)" }]
        : [{ transform: `translateX(${distance}px)` }, { transform: "none" }],
      { duration: 360, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
  }, [narrow]);

  function toggleMenu() {
    top.current = surface.current?.getBoundingClientRect().top;
    setOpen(!open);
  }

  // The menu of small screens takes its room at once, the page slides after it.
  useLayoutEffect(() => {
    const node = surface.current;
    if (!node || top.current === undefined) return;
    const distance = top.current - node.getBoundingClientRect().top;
    top.current = undefined;
    if (!distance || prefersReducedMotion()) return;
    node.getAnimations().forEach((animation) => animation.cancel());
    node.animate([{ transform: `translateY(${distance}px)` }, { transform: "none" }], {
      duration: 420,
      easing: "cubic-bezier(.2,.7,.2,1)",
    });
  }, [open]);

  return (
    <div data-narrow={narrow || undefined} className={cx(styles.frame, "group/frame")}>
      <aside className={styles.sidebar}>
        <div className="flex min-h-11 items-center justify-between gap-2 lg:pl-3 lg:group-data-narrow/frame:justify-center lg:group-data-narrow/frame:pl-0">
          <LogoLink
            href={panelRoutes.overview}
            aria-label="Vendora panel ana ekranı"
            tone="light"
            onNavigate={(event) => {
              // Already there: Next.js would only fetch the same page again.
              if (pathname === panelRoutes.overview) event.preventDefault();
            }}
            className="lg:group-data-narrow/frame:hidden"
          />
          <button
            type="button"
            aria-pressed={narrow}
            aria-label="Menüyü daralt"
            onClick={toggle}
            className="press grid size-11 place-items-center rounded-full bg-body text-white max-lg:hidden"
          >
            <CollapseIcon className="size-4 transition-motion group-data-narrow/frame:rotate-180" />
          </button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="panel-menu"
            onClick={toggleMenu}
            className="press min-h-11 rounded-full bg-white px-5 text-ui font-medium text-ink lg:hidden"
          >
            <SwapLabel>{open ? "Menüyü kapat" : "Menü"}</SwapLabel>
          </button>
        </div>
        <SidebarNavigation
          id="panel-menu"
          counters={{ queue: drafts.length, alerts: alerts.filter(({ fresh }) => fresh).length }}
          narrow={narrow}
          className={cx(!open && "max-lg:hidden")}
        />
      </aside>
      <div ref={surface} data-way={way} className={styles.surface}>
        {children}
      </div>
    </div>
  );
}
