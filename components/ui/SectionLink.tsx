"use client";

import { ButtonLink } from "./Button";
import type { ButtonLinkProps } from "./Button";

export type SectionLinkProps = ButtonLinkProps & { href: `#${string}` };

/**
 * ButtonLink to a section of the same page. The section needs an `id` and
 * `tabIndex={-1}`.
 *
 * The router scrolls and keeps the back button working, but it leaves the
 * keyboard on the link. A plain `<a>` moves it to the section, so this does
 * too. New tab clicks do not reach `onNavigate`.
 */
export function SectionLink({ href, ...props }: SectionLinkProps) {
  return (
    <ButtonLink
      {...props}
      href={href}
      onNavigate={() =>
        document.getElementById(href.slice(1))?.focus({ preventScroll: true })
      }
    />
  );
}
