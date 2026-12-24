import Link from "next/link";
import type { ReactNode } from "react";
import { SampleLabel } from "./StatusBadge";

/** Heading of a part of the page, with an optional link at the end. */
export function SectionTitle({
  children,
  sample,
  link,
}: {
  children: ReactNode;
  sample?: boolean;
  link?: { label: string; href: string };
}) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
      <div className="flex items-center gap-3">
        <h2 className="text-title font-semibold">{children}</h2>
        {sample && <SampleLabel />}
      </div>
      {link && (
        <Link
          href={link.href}
          className="flex min-h-11 items-center rounded-sm text-ui text-body underline underline-offset-3 hover:text-ink"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
