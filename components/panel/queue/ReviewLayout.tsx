import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** List on the left, the selected one on the right. */
export function ReviewLayout({ list, children }: { list: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-start">
      {list}
      {children}
    </div>
  );
}

/** One row of the list. The chosen one has an ink edge. */
export function ReviewRow({ id, selected, onSelect, children }: {
  id: string;
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <li data-row={id}>
      <button
        type="button"
        aria-current={selected || undefined}
        onClick={onSelect}
        className={cx(
          "raise press flex w-full items-start gap-3 rounded-lg border bg-card p-4 text-left [--press-scale:0.99]",
          selected ? "border-ink shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line",
        )}
      >
        {children}
      </button>
    </li>
  );
}
