import Link from "next/link";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/lib/cx";
import { LogoLink } from "./Logo";
import { footerNavigation } from "./navigation";

export type SiteFooterProps = Omit<ComponentPropsWithRef<"footer">, "children">;

/**
 * Footer of the marketing pages. Place it after the light panel, directly on
 * the dark shell. It lines up with the header without extra padding.
 */
export function SiteFooter({ className, ...props }: SiteFooterProps) {
  return (
    <footer
      {...props}
      className={cx(
        "px-frame pt-3 pb-7 text-ui text-on-dark-muted md:pt-2 md:pb-6",
        className,
      )}
    >
      <div className="container-page flex flex-col items-start gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-6">
        <LogoLink tone="light" size="sm" className="justify-self-start" />
        <FooterNavigation />
        <p className="md:justify-self-end">
          © {new Date().getFullYear()} Vendora
        </p>
      </div>
    </footer>
  );
}

function FooterNavigation() {
  const list = (
    <ul className="grid grid-cols-[auto_1fr] gap-x-10 sm:flex sm:gap-x-5">
      {footerNavigation.map(({ label, href }) => (
        <li key={label} className="flex min-h-11 items-center">
          {href ? (
            <Link
              href={href}
              className="press flex min-h-11 items-center rounded-sm text-white opacity-85 hover:opacity-100"
            >
              {label}
            </Link>
          ) : (
            label
          )}
        </li>
      ))}
    </ul>
  );

  // A navigation landmark without a single link would mislead screen readers.
  return footerNavigation.some(({ href }) => href) ? (
    <nav aria-label="Alt menü">{list}</nav>
  ) : (
    list
  );
}
