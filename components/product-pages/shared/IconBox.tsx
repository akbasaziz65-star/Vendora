import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const tones = {
  accent: "bg-accent text-ink",
  soft: "bg-accent-soft text-info-ink",
  info: "bg-info text-info-ink",
  success: "bg-success text-success-ink",
  warning: "bg-warning text-warning-ink",
  dark: "bg-ink text-white",
  neutral: "bg-track text-body",
};

export type IconBoxTone = keyof typeof tones;

/**
 * Color box behind an icon or a letter. It is IconTile of the home page with
 * the extra tones that these pages need. Set its size with `className`.
 */
export function IconBox({
  tone,
  className,
  children,
}: {
  tone: IconBoxTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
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
