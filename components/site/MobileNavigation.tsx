"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { SignupLink } from "./SignupLink";
import { loginItem, mainNavigation } from "./navigation";

/** Tailwind's `lg`, where SiteNavigation takes over. */
const desktopQuery = "(min-width: 64rem)";

const menuLine = "origin-center transition-motion [transform-box:fill-box]";

/**
 * Menu button and the panel under the header, below `lg`. The panel is placed
 * against the nearest positioned ancestor, the header container.
 */
export function MobileNavigation({
  className,
}: {
  /** Applied to the menu button. */
  className?: string;
}) {
  const pathname = usePathname();
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Also covers the browser's back and forward buttons.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!root.current?.contains(event.target as Node)) setOpen(false);
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      },
      { signal },
    );
    window
      .matchMedia(desktopQuery)
      .addEventListener("change", () => setOpen(false), { signal });

    return () => controller.abort();
  }, [open]);

  // Rows follow the panel in, but leave together with it.
  const row = cx(
    "transition-motion",
    open ? "delay-(--enter-delay)" : "-translate-y-2 opacity-0",
  );

  return (
    <div
      ref={root}
      className="lg:hidden"
      // Tabbing past the last link must not leave the page under an open menu.
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <Button
        ref={toggle}
        iconOnly
        size="sm"
        variant="secondary"
        aria-label="Menü"
        aria-expanded={open}
        aria-controls={panelId}
        className={className}
        onClick={() => setOpen((current) => !current)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-5!"
        >
          {/* Each line sits 3 units from the center: it moves there and turns,
              so both states share the same middle point. */}
          <path
            d="M4 9h16"
            className={cx(menuLine, open && "translate-y-[3px] rotate-45")}
          />
          <path
            d="M4 15h16"
            className={cx(menuLine, open && "-translate-y-[3px] -rotate-45")}
          />
        </svg>
      </Button>

      <div
        id={panelId}
        inert={!open}
        onClick={(event) => {
          if (!(event.target as Element).closest("a")) return;
          setOpen(false);
          toggle.current?.focus({ preventScroll: true });
        }}
        className={cx(
          // 22px corners minus 8px padding equal the 14px corners of the rows.
          "absolute inset-x-gutter top-full isolate z-overlay -mt-2 ml-auto max-w-sm rounded-lg border bg-card p-2 shadow-float transition-motion [--enter-delay:0ms]",
          !open && "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <nav aria-label="Ana menü">
          <ul className="stagger flex flex-col gap-1">
            {mainNavigation.map(({ label, href }) => (
              <li key={href} className={row}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="hover-fill press flex min-h-12 items-center rounded-md px-4 text-md font-medium text-ink aria-[current=page]:bg-ink aria-[current=page]:text-white forced-colors:aria-[current=page]:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div
          className={cx(
            "mt-2 flex flex-wrap gap-2 border-t pt-2 [--enter-delay:150ms]",
            row,
          )}
        >
          <ButtonLink
            href={loginItem.href}
            size="sm"
            variant="secondary"
            className="grow whitespace-nowrap"
          >
            {loginItem.label}
          </ButtonLink>
          <SignupLink className="grow" />
        </div>
      </div>
    </div>
  );
}
