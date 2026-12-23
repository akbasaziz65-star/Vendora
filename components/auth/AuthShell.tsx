import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/components/marketing/icons";
import { LogoLink } from "@/components/site/Logo";
import { authFooterNavigation } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { AuthNavigation } from "./AuthNavigation";
import { AuthStage } from "./AuthStage";
import { AuthVisual } from "./AuthVisual";
import styles from "./Auth.module.css";

/**
 * The shared frame keeps the switch and the product visual mounted when
 * the two sides trade places. Phones keep the switch in the same position.
 *
 * A page brings AuthHeading and a form. They are rows 1 and 3 of the grid, and
 * the switch between them is row 2, although it comes first in the markup.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <AuthStage visual={<AuthVisual className="max-lg:hidden" />}>
      <header className="flex items-center justify-between gap-2">
        <LogoLink />
        <ButtonLink
          href="/"
          size="sm"
          variant="secondary"
          leadingIcon={
            <ArrowLeftIcon className="transition-motion motion-safe:group-hover/button:-translate-x-0.5" />
          }
          className="max-[22rem]:px-4"
        >
          Siteye dön
        </ButtonLink>
      </header>

      {/* The space above follows the height of the screen and not of the
          form. Centering would move the switch from page to page. */}
      <main className="mx-auto grid w-full max-w-102.5 grid-cols-1 content-start pt-10 lg:pt-[clamp(1.75rem,7svh,6rem)]">
        <AuthNavigation className="row-start-2 mt-6 animate-fade-up [--enter-delay:100ms]" />
        <div className={styles.wipe} aria-hidden="true"><span /></div>
        {children}
        <noscript className="row-start-4 mt-4 text-xs text-body">
          Bu form için JavaScript gerekiyor. Kapalıyken bilgilerin hiçbir yere
          gönderilmez.
        </noscript>
      </main>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-x-5 pt-7 text-xs text-muted">
        <p>© {new Date().getFullYear()} Vendora</p>
        <ul className="flex gap-x-5">
          {authFooterNavigation.map(({ label, href }) => (
            <li key={label} className="flex min-h-11 items-center">
              {href ? (
                <Link
                  href={href}
                  className="flex min-h-11 items-center rounded-sm text-body underline underline-offset-3 hover:text-ink"
                >
                  {label}
                </Link>
              ) : (
                label
              )}
            </li>
          ))}
        </ul>
      </footer>
    </AuthStage>
  );
}
