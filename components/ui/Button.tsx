import Link from "next/link";
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "onDark"
  | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

type ButtonLook = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Moves the trailing icon on hover. Only for arrows that point somewhere. */
  iconMotion?: "forward" | "out";
};

/** An icon-only button has no visible text, so it must carry a name. */
type ButtonLabel =
  | { iconOnly?: false; children: ReactNode }
  | { iconOnly: true; children: ReactNode; "aria-label": string };

export type ButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> &
  ButtonLook &
  ButtonLabel & {
    /** Blocks clicks and shows a spinner. Size and focus are kept. */
    loading?: boolean;
    /** Added to the accessible name while loading. */
    loadingLabel?: string;
  };

export type ButtonLinkProps = Omit<
  ComponentPropsWithRef<typeof Link>,
  "children"
> &
  ButtonLook &
  ButtonLabel;

/* Each variant names its own border color: two border utilities on one element
   are decided by their order in the stylesheet, not in the class name. */
const variants: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-ink text-white disabled:bg-fill disabled:text-muted",
  secondary:
    "border-line bg-card text-ink disabled:bg-fill disabled:text-muted",
  accent: "border-transparent bg-accent text-ink disabled:opacity-50",
  onDark: "border-transparent bg-white text-ink disabled:opacity-50",
  destructive:
    "border-danger bg-card text-danger-ink disabled:border-line disabled:bg-fill disabled:text-muted",
};

const sizes: Record<ButtonSize, { text: string; icon: string }> = {
  sm: { text: "min-h-11 px-5 text-ui", icon: "size-11" },
  md: { text: "min-h-12.5 px-6 text-sm", icon: "size-12.5" },
  lg: { text: "min-h-13 px-7 text-md", icon: "size-13" },
};

const iconMotions = {
  forward: "motion-safe:group-hover/button:translate-x-0.5",
  out: "motion-safe:group-hover/button:translate-x-0.5 motion-safe:group-hover/button:-translate-y-0.5",
};

function buttonClass(
  { variant = "primary", size = "md", fullWidth }: ButtonLook,
  iconOnly: boolean | undefined,
  className: string | undefined,
) {
  return cx(
    "group/button raise press inline-flex max-w-full items-center justify-center rounded-full border text-center font-medium",
    variants[variant],
    iconOnly ? cx(sizes[size].icon, "shrink-0") : cx(sizes[size].text, "py-2"),
    fullWidth && "w-full",
    className,
  );
}

function ButtonContent({
  leadingIcon,
  trailingIcon,
  iconMotion,
  loading,
  children,
}: Pick<ButtonLook, "leadingIcon" | "trailingIcon" | "iconMotion"> & {
  loading?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex min-w-0 items-center justify-center gap-2 leading-snug transition-motion [&_svg]:size-4",
        loading && "scale-85 opacity-0",
      )}
    >
      {leadingIcon}
      {children}
      {trailingIcon && (
        <span
          className={cx(
            "shrink-0 transition-motion",
            iconMotion && iconMotions[iconMotion],
          )}
        >
          {trailingIcon}
        </span>
      )}
    </span>
  );
}

function blockClick(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/** Runs an action. For navigation use ButtonLink. */
export function Button({
  variant,
  size,
  fullWidth,
  leadingIcon,
  trailingIcon,
  iconMotion,
  iconOnly,
  loading = false,
  loadingLabel = "Yükleniyor",
  type = "button",
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cx(
        buttonClass({ variant, size, fullWidth }, iconOnly, className),
        loading && "cursor-progress",
      )}
      // aria-disabled instead of disabled: the button keeps keyboard focus.
      aria-disabled={loading || props["aria-disabled"]}
      aria-busy={loading || undefined}
      aria-label={
        loading && ariaLabel ? `${ariaLabel}, ${loadingLabel}` : ariaLabel
      }
      onClick={loading ? blockClick : onClick}
    >
      <ButtonContent
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
        iconMotion={props.disabled ? undefined : iconMotion}
        loading={loading}
      >
        {children}
      </ButtonContent>
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute inset-0 grid place-items-center transition-motion",
          !loading && "scale-50 opacity-0",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={cx("size-5", loading && "animate-spin")}
        >
          <circle cx="12" cy="12" r="9" opacity="0.25" />
          <path d="M21 12a9 9 0 0 0-9-9" />
        </svg>
      </span>
      {loading && <span className="sr-only">{loadingLabel}</span>}
    </button>
  );
}

/** Goes to another page or section. Looks like Button, is a real link. */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  leadingIcon,
  trailingIcon,
  iconMotion,
  iconOnly,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={buttonClass({ variant, size, fullWidth }, iconOnly, className)}
    >
      <ButtonContent
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
        iconMotion={iconMotion}
      >
        {children}
      </ButtonContent>
    </Link>
  );
}
