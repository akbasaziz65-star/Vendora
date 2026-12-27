"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchDeck } from "./deckMotion";

/** List of plan cards. The cards work without it, here only their movement is connected. */
export function PlanDeck(props: ComponentPropsWithoutRef<"ul">) {
  return <ul {...props} ref={watchDeck} />;
}

/** Outline of a card, drawn by deckMotion.ts. */
export function CardLine() {
  return (
    <svg aria-hidden="true" data-line="" fill="none" className="pointer-events-none invisible absolute -inset-px size-[calc(100%+2px)] overflow-visible">
      <path stroke="var(--color-ink)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
