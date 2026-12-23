import { PlusIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import styles from "./ToggleIcon.module.css";

const sizes = {
  sm: { circle: "size-9", icon: "size-5" },
  md: { circle: "size-11", icon: "size-5.5" },
};

/**
 * Plus in a circle. Open, it turns into a cross while a dark copy opens from
 * its middle. It only shows the state; the button is the element around or under it,
 * so it lets clicks through. That area carries `group/toggle`.
 */
export function ToggleIcon({
  open,
  size = "md",
  className,
}: {
  open: boolean;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { circle, icon } = sizes[size];

  return (
    <span
      aria-hidden="true"
      className={cx(
        "pointer-events-none relative grid shrink-0 place-items-center rounded-full bg-fill text-ink transition-motion motion-safe:group-hover/toggle:scale-105 motion-safe:group-active/toggle:scale-95 noscript:hidden",
        circle,
        open && cx(styles.open, "rotate-45"),
        className,
      )}
    >
      <PlusIcon className={icon} />
      <span
        className={cx(
          styles.fill,
          "absolute inset-0 grid place-items-center rounded-full bg-ink text-white",
        )}
      >
        <PlusIcon className={icon} />
      </span>
    </span>
  );
}
