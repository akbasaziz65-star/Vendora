"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authNavigation } from "@/components/site/navigation";
import { cx } from "@/lib/cx";
import styles from "./Auth.module.css";

/**
 * Looks like Tabs, but these are links to two pages. The pill rests where the
 * stylesheet puts it for the page; pillMotion.ts moves it during a change.
 */
export function AuthNavigation({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Hesap" data-switch="" className={className}>
      <div className="relative isolate rounded-xl bg-track p-1">
        {/* The clip would cut a shadow of the pill itself. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 [filter:drop-shadow(var(--shadow-tab))]"
        >
          <span data-pill="" className={styles.pill} />
        </span>
        <ul className="relative flex">
          {authNavigation.map(({ label, href }) => (
            <li key={href} className="flex-1">
              <Link
                id={linkId(href)}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="group/auth flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-center text-sm leading-snug font-medium text-body hover:text-ink aria-[current=page]:text-ink forced-colors:aria-[current=page]:underline"
              >
                <span className="transition-motion motion-safe:group-active/auth:scale-95">
                  {label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** "Hesabın yok mu? Kayıt ol", the way to the other page under a form. */
export function AuthSwitch({
  question,
  href,
  className,
}: {
  question: string;
  href: string;
  className?: string;
}) {
  const label = authNavigation.find((item) => item.href === href)?.label;

  return (
    <p
      className={cx(
        "flex flex-wrap items-center justify-center gap-x-2 text-ui text-body",
        className,
      )}
    >
      {question}
      <Link
        href={href}
        // This link leaves with its page. The one in the switch stays, so the
        // keyboard goes on from there.
        onNavigate={() =>
          document.getElementById(linkId(href))?.focus({ preventScroll: true })
        }
        className="flex min-h-11 items-center rounded-sm px-1 font-semibold text-ink"
      >
        <span className={styles.underlined}>{label}</span>
      </Link>
    </p>
  );
}

function linkId(href: string) {
  return `auth-${href.slice(1)}`;
}
