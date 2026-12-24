import Link from "next/link";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/lib/cx";
import { AccountLogoLink } from "./AccountLogoLink";
import { HeaderStroke } from "./HeaderStroke";
import strokeStyles from "./HeaderStroke.module.css";
import { MobileNavigation } from "./MobileNavigation";
import styles from "./SiteHeader.module.css";
import { SignupLink } from "./SignupLink";
import { SiteNavigation } from "./SiteNavigation";
import { loginItem, mainNavigation } from "./navigation";

export type SiteHeaderProps = Omit<
  ComponentPropsWithRef<"header">,
  "children"
> & {
  /** Logo, menu and actions open once, when the site is loaded. */
  entrance?: boolean;
};

/**
 * Header of the marketing pages. Place it first inside the light panel, at
 * full width: it brings its own container, gutters and vertical padding.
 */
export function SiteHeader({ entrance, className, ...props }: SiteHeaderProps) {
  // Set on the actions one by one: a transform on their group would become the
  // reference box of the mobile panel.
  const enter = entrance && styles.hang;

  return (
    <header
      {...props}
      className={cx(
        "relative z-header has-[[aria-expanded=true]]:z-overlay",
        className,
      )}
    >
      <div
        className={cx(
          "container-page relative flex items-center justify-between gap-3 py-4",
          // Equal outer columns keep the menu on the true center of the page.
          "lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:py-7",
        )}
      >
        <AccountLogoLink className={cx("justify-self-start", enter)} />
        <SiteNavigation className={cx("max-lg:hidden", entrance && styles.menu)} />
        <div className={cx(styles.actions, "flex items-center gap-2 justify-self-end")}>
          <Link
            href={loginItem.href}
            className={cx(
              "hover-fill press isolate flex min-h-11 items-center rounded-full px-4 text-ui font-medium whitespace-nowrap [--hover-fill:var(--color-card)] max-lg:hidden",
              strokeStyles.login,
              enter,
            )}
          >
            <span data-stroke-label="">{loginItem.label}</span>
            <HeaderStroke variant="login" />
          </Link>
          <SignupLink withStroke className={cx("max-lg:hidden", enter)} />
          {/* Fits next to the logo from 384px; below that it is in the menu. */}
          <SignupLink
            icon={false}
            className={cx("max-[24rem]:hidden lg:hidden", enter)}
          />
          <MobileNavigation className={cx(enter)} />
        </div>
      </div>

      {/* The menu button needs JavaScript; these links do not. */}
      <noscript>
        <nav
          aria-label="Ana menü"
          className="container-page flex flex-wrap gap-x-5 text-ui lg:hidden"
        >
          {[...mainNavigation, loginItem].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center underline"
            >
              {label}
            </Link>
          ))}
        </nav>
      </noscript>
    </header>
  );
}
