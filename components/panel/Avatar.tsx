import { cx } from "@/lib/cx";
import { initials } from "@/lib/panel/format";

const tones = {
  accent: "bg-accent text-ink",
  dark: "bg-dark text-white",
  neutral: "bg-line text-ink",
  warning: "bg-warning text-ink",
};
const order = Object.values(tones);

/** Initials in a circle. The name must stand next to it: this is decoration. */
export function Avatar({
  name,
  index = 0,
  className,
}: {
  name: string;
  /** Place in a list. Neighbours get different colors. */
  index?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        order[index % order.length],
        className ?? "size-10 text-ui",
      )}
    >
      {initials(name)}
    </span>
  );
}
