"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authNavigation } from "@/components/site/navigation";
import { useRouteIndicator } from "@/components/site/useRouteIndicator";
import { SlidingIndicator } from "@/components/ui/SlidingIndicator";
import { cx } from "@/lib/cx";

/** Looks like Tabs, but these are links to two pages. */
export function AuthNavigation({ className }: { className?: string }) {
  const pathname = usePathname();
  const list = useRouteIndicator(pathname);

  return (
    <nav aria-label="Hesap" className={className}>
      <ul ref={list} className="isolate flex rounded-xl bg-track p-1">
        {authNavigation.map(({ label, href }) => (
          <li key={href} className="flex-1">
            <Link
              id={linkId(href)}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="group/auth relative flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-center text-sm leading-snug font-medium text-body hover:text-ink aria-[current=page]:text-ink forced-colors:aria-[current=page]:underline"
            >
              <SlidingIndicator className="text-card [filter:drop-shadow(var(--shadow-tab))] group-aria-[current=page]/auth:visible" />
              <span className="transition-motion motion-safe:group-active/auth:scale-95">
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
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
        className="flex min-h-11 items-center rounded-sm px-1 font-semibold text-ink underline underline-offset-3"
      >
        {label}
      </Link>
    </p>
  );
}

function linkId(href: string) {
  return `auth-${href.slice(1)}`;
}
