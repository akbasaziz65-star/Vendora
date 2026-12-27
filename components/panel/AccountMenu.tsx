"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PersonIcon } from "@/components/marketing/icons";
import { order } from "@/components/marketing/service-previews/order";
import { signOut } from "@/lib/authActions";
import { cx } from "@/lib/cx";
import { initials } from "@/lib/panel/format";
import styles from "./Header.module.css";
import { ChevronDownIcon } from "./icons";
import { panelRoutes } from "./navigation";

const links = [
  { label: "Ayarlar", href: panelRoutes.settings },
  { label: "Paket ve kullanım", href: panelRoutes.plan },
  { label: "Bağlı mağazalar", href: panelRoutes.stores },
];
const row = "hover-fill flex min-h-11 w-full items-center rounded-md px-4 text-left text-sm font-medium";

/** `compact` shows the initials only, as on every page but the overview. */
export function AccountMenu({ name, storeName, compact }: { name: string; storeName: string; compact?: boolean }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener(
      "pointerdown",
      ({ target }) => {
        if (!root.current?.contains(target as Node)) setOpen(false);
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      ({ key }) => {
        if (key !== "Escape") return;
        setOpen(false);
        toggle.current?.focus();
      },
      { signal },
    );
    return () => controller.abort();
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={({ relatedTarget, currentTarget }) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={compact ? "Hesabım" : undefined}
        onClick={() => setOpen(!open)}
        className={cx(
          "press flex items-center justify-center gap-2 rounded-full bg-dark text-sm font-medium text-white",
          compact ? "size-12" : "min-h-12 px-4 sm:px-5",
        )}
      >
        {compact ? (
          initials(name)
        ) : (
          <>
            <PersonIcon className="size-4.5" />
            <span className="max-sm:sr-only">Hesabım</span>
            <ChevronDownIcon className={cx("size-4 transition-motion", open && "rotate-180")} />
          </>
        )}
      </button>
      <div
        id={id}
        inert={!open}
        data-open={open || undefined}
        className={cx(
          styles.menu,
          "absolute top-full right-0 isolate z-overlay mt-2 w-64 max-w-[80vw] origin-top-right rounded-lg border bg-card p-2 shadow-float",
          !open && "pointer-events-none -translate-y-3 scale-90 opacity-0",
        )}
      >
        <div className="border-b px-4 pt-2 pb-3">
          <p className="truncate text-sm font-medium">{name}</p>
          {storeName && <p className="truncate text-xs text-muted">{storeName}</p>}
        </div>
        <ul className="mt-2">
          {links.map(({ label, href }, index) => (
            <li key={href} style={order(index)}>
              <Link href={href} onClick={() => setOpen(false)} className={row}>
                {label}
              </Link>
            </li>
          ))}
          <li style={order(links.length)}>
            <form action={signOut} data-sign-out="">
              <button type="submit" className={row}>
                Çıkış yap
              </button>
            </form>
          </li>
        </ul>
      </div>
    </div>
  );
}
