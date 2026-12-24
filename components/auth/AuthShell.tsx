import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowPair } from "@/components/marketing/ArrowPair";
import { AccountLogoLink } from "@/components/site/AccountLogoLink";
import { authFooterNavigation } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { AuthHeading } from "./AuthHeading";
import { AuthNavigation } from "./AuthNavigation";
import { AuthStage } from "./AuthStage";
import { AuthVisual } from "./AuthVisual";
import styles from "./Auth.module.css";

/**
 * The frame of both account pages. Heading, switch and product visual stay
 * mounted while the two sides trade places; a page only brings its form.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <AuthStage visual={<AuthVisual className="max-lg:hidden" />}>
      <header className="flex items-center justify-between gap-2">
        <AccountLogoLink className={styles.logo} />
        <ButtonLink
          href="/"
          size="sm"
          variant="secondary"
          data-arrows=""
          leadingIcon={
            <span className="-scale-x-100">
              <ArrowPair />
            </span>
          }
          className="max-[22rem]:px-4"
        >
          Siteye dön
        </ButtonLink>
      </header>

      {/* The space above follows the height of the screen and not of the
          form. Centering would move the switch from page to page. */}
      <main className="relative mx-auto w-full max-w-102.5 pt-10 lg:pt-[clamp(1.75rem,7svh,6rem)]">
        <AuthHeading />
        <AuthNavigation className="mt-6 animate-fade-up [--enter-delay:100ms]" />
        {children}
        <noscript className="mt-4 block text-xs text-body">
          Bu form için JavaScript gerekiyor. Kapalıyken bilgilerin hiçbir yere
          gönderilmez.
        </noscript>
        <svg aria-hidden="true" data-ring="" className={styles.ring}>
          <rect rx="15.5" />
        </svg>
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
