import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const tones = {
  accent: "bg-accent text-ink",
  success: "bg-success text-success-ink",
  warning: "bg-warning text-warning-ink",
  dark: "bg-dark text-white",
};

export type IconTone = keyof typeof tones;

/** Rounded color box behind an icon. Set its size with `className`. */
export function IconTile({
  tone,
  className,
  children,
}: {
  tone: IconTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "grid shrink-0 place-items-center rounded-md",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
