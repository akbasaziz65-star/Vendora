"use client";

import type { ComponentPropsWithoutRef } from "react";
import { createCardSwing } from "./cardSwing";
import { createPeriodMotion } from "./periodMotion";

/**
 * Frame of the period switch and the plan cards. Everything inside is plain
 * HTML and works without this: the radios hold the period and the styles show
 * its prices. Here only the movement between the two is connected.
 */
export function PlanStage(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={connect} />;
}

/** Ref callback: React runs the returned cleanup when the stage is removed. */
function connect(stage: HTMLDivElement | null): (() => void) | undefined {
  if (!stage) return undefined;
  const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-plan]"));
  const parts = [
    createPeriodMotion(stage),
    ...cards.map((card) => createCardSwing(card)),
  ];
  return () => {
    for (const part of parts) part.destroy();
  };
}
