"use client";

import { elapsed } from "@/lib/panel/format";
import { usePanel } from "./PanelState";

/** Drafts that wait right now, for a card with a figure. */
export function QueueFigure() {
  const { drafts, now } = usePanel();
  const oldest = drafts.at(-1);
  return (
    <>
      <p className="text-figure">{drafts.length}</p>
      <p className="mt-1 text-xs text-muted">
        {oldest ? `En eskisi ${elapsed(oldest.receivedAt, now, true)} önce geldi` : "Bekleyen iş yok"}
      </p>
    </>
  );
}
