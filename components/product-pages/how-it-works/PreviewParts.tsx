import { Fragment } from "react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { row } from "./demoRow";

/** Step label, "Örnek" mark and title at the top of a preview. */
export function PreviewHeader({
  label,
  title,
}: {
  label: string;
  title: string;
}) {
  return (
    <div {...row(0)}>
      <div className="flex items-start justify-between gap-4">
        <p className="eyebrow pt-0.5">{label}</p>
        <span className="rounded-full bg-fill px-3 py-1 text-2xs font-medium text-body">
          Örnek
        </span>
      </div>
      <h3 className="mt-3 text-[1.375rem] leading-[1.3] font-medium text-balance md:text-[1.5rem]">
        {title}
      </h3>
    </div>
  );
}

/**
 * A sentence in words, so that each one can be written at its own moment. The
 * spaces stay real, so it reads, wraps and copies like plain text.
 */
export function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span data-word="" style={{ "--word": index } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** Line at the foot of a preview. It stays at the bottom of the panel. */
export function PreviewNote({
  order,
  children,
}: {
  order: number;
  children: ReactNode;
}) {
  return (
    <p {...row(order)} className="mt-auto pt-5 text-ui text-pretty text-muted">
      {children}
    </p>
  );
}

const pillTones = {
  success: "bg-success text-success-ink",
  warning: "bg-warning text-warning-ink",
  soft: "bg-accent-soft text-info-ink",
  neutral: "bg-track text-body",
};

/** State in words with a small icon. It is not a control. */
export function StatusPill({
  tone,
  icon,
  className,
  children,
}: {
  tone: keyof typeof pillTones;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5",
        pillTones[tone],
        className,
      )}
    >
      <span data-settle="" className="grid">
        {icon}
      </span>
      {children}
    </span>
  );
}
