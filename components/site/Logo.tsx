import Link from "next/link";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/lib/cx";

export type LogoProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  variant?: "full" | "symbol";
  /** `ink` on light surfaces, `light` on dark ones, `mono` on accent. */
  tone?: "ink" | "light" | "mono";
  /** `md` in headers, `sm` in the footer and inside cards. */
  size?: "sm" | "md";
};

const tones = { ink: "text-ink", light: "text-white", mono: "text-ink" };

// Whole pixel symbol heights keep its flat top and bottom edges sharp.
const sizes = {
  sm: { text: "text-md", symbol: "h-4" },
  md: { text: "text-title tracking-[-0.3px]", symbol: "h-4.75" },
};

/** The Vendora mark. It is not a link; for the home link use LogoLink. */
export function Logo({
  variant = "full",
  tone = "ink",
  size = "md",
  className,
  ...props
}: LogoProps) {
  const symbolOnly = variant === "symbol";

  return (
    <span
      {...props}
      className={cx(
        "inline-flex items-center gap-3 leading-none font-semibold",
        tones[tone],
        sizes[size].text,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 22"
        width="24"
        height="22"
        fill="currentColor"
        role={symbolOnly ? "img" : undefined}
        aria-label={symbolOnly ? "Vendora" : undefined}
        aria-hidden={symbolOnly ? undefined : true}
        className={cx(
          "w-auto transition-motion motion-safe:group-hover/logo:-translate-y-px motion-safe:group-hover/logo:scale-105",
          sizes[size].symbol,
        )}
      >
        {/* The body reaches half a unit under the tip, so no seam shows. */}
        <path d="M1.84 4.5h6.89L12 13l5-13h7l-9 22H9z" />
        <path
          d="M0 0h7l1.92 5H2.05z"
          className={tone === "mono" ? undefined : "fill-accent"}
        />
      </svg>
      {!symbolOnly && <span translate="no">Vendora</span>}
    </span>
  );
}

export type LogoLinkProps = Omit<
  ComponentPropsWithRef<typeof Link>,
  "href" | "children"
> &
  Pick<LogoProps, "tone" | "size"> & {
    /** Start page of the area it stands in. Then give it an `aria-label` too. */
    href?: ComponentPropsWithRef<typeof Link>["href"];
  };

/** Logo that goes to the home page, or to the start page given as `href`. */
export function LogoLink({ href = "/", tone, size, className, ...props }: LogoLinkProps) {
  return (
    <Link
      aria-label="Vendora ana sayfa"
      {...props}
      href={href}
      className={cx(
        // The padding gives the focus ring air; the margin keeps the symbol
        // on the content edge.
        "group/logo press -mx-2 inline-flex min-h-11 shrink-0 items-center rounded-md px-2",
        className,
      )}
    >
      <Logo tone={tone} size={size} />
    </Link>
  );
}
