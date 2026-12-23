import { cx } from "@/lib/cx";

/**
 * Large serif number such as 01. It is decoration and hidden from screen
 * readers; use an `ol` when the order matters.
 */
export function OrderNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "font-serif text-[1.75rem] leading-none text-decor",
        className,
      )}
    >
      {String(value).padStart(2, "0")}
    </span>
  );
}
