import Link from "next/link";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/lib/cx";

export type CardVariant = "default" | "dark" | "outlined" | "elevated";
export type CardPadding = "none" | "sm" | "md";

export type CardProps = ComponentPropsWithRef<"div"> & {
  as?: "div" | "article" | "section" | "li";
  variant?: CardVariant;
  padding?: CardPadding;
  /** Hover and press feedback. Needs one CardAction inside. */
  interactive?: boolean;
};

const variants: Record<CardVariant, string> = {
  default: "bg-card text-ink",
  dark: "bg-dark text-white",
  outlined: "border-line bg-card text-ink",
  elevated: "bg-card text-ink shadow-float",
};

const paddings: Record<CardPadding, string> = {
  none: "",
  sm: "p-5",
  md: "p-5 md:p-7",
};

export function Card({
  as = "div",
  variant = "default",
  padding = "md",
  interactive,
  className,
  ...props
}: CardProps) {
  // All allowed tags take the same attributes; one type keeps ref simple.
  const Tag = as as "div";
  return (
    <Tag
      {...props}
      data-variant={variant}
      className={cx(
        "group/card flex min-w-0 flex-col rounded-lg border border-transparent",
        variants[variant],
        paddings[padding],
        interactive && "raise press [--press-scale:0.99]",
        className,
      )}
    />
  );
}

/** Top row: icon or label on the left, number or control on the right. */
export function CardHeader({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      className={cx("mb-5 flex items-center justify-between gap-4", className)}
    />
  );
}

export function CardTitle({
  as: Tag = "h3",
  className,
  ...props
}: ComponentPropsWithRef<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return <Tag {...props} className={cx("text-title", className)} />;
}

export function CardDescription({
  className,
  ...props
}: ComponentPropsWithRef<"p">) {
  return (
    <p
      {...props}
      className={cx(
        "mt-2 text-sm text-body group-data-[variant=dark]/card:text-on-dark-muted",
        className,
      )}
    />
  );
}

/** Takes the free height, so footers line up across a row of cards. */
export function CardContent({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <div {...props} className={cx("mt-5 flex-1", className)} />;
}

export function CardFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      className={cx(
        "mt-auto flex flex-wrap items-center gap-3 pt-5",
        className,
      )}
    />
  );
}

export type CardActionProps =
  | ComponentPropsWithRef<typeof Link>
  | (ComponentPropsWithRef<"button"> & { href?: never });

/**
 * The single action of an interactive card: a link with `href`, otherwise a
 * button. It sits in the title and its hit area covers the whole card, so the
 * card itself stays plain, valid HTML.
 */
export function CardAction(props: CardActionProps) {
  const className = cx("stretched text-left", props.className);
  return props.href !== undefined ? (
    <Link {...props} className={className} />
  ) : (
    <button type="button" {...props} className={className} />
  );
}
