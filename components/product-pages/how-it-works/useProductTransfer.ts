import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import type { StepId } from "./stepLinks";

type Position = { x: number; y: number; width: number };

function position(element: Element, frame: DOMRect): Position {
  const rect = element.getBoundingClientRect();
  return { x: rect.left - frame.left, y: rect.top - frame.top, width: rect.width };
}

/** A shallow arc sampled once on selection. The browser interpolates between
 * samples without a JS frame loop or measurements while the cup is moving. */
function arc(from: Position, to: Position, width: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lift = Math.min(32, Math.hypot(dx, dy) * .22);
  return Array.from({ length: 17 }, (_, index) => {
    const t = index / 16;
    const curve = 4 * t * (1 - t);
    const x = from.x + dx * t;
    const y = from.y + dy * t - curve * lift;
    const scale = (from.width + (to.width - from.width) * t) / width;
    return { transform: `translate(${x}px, ${y}px) scale(${scale})` };
  });
}

/** The two real drawings stay in the layout. Only the temporary copy travels. */
export function useProductTransfer(step: StepId | undefined) {
  const stage = useRef<HTMLDivElement>(null);
  const previous = useRef(step);
  const interrupted = useRef<Position | null>(null);

  useLayoutEffect(() => {
    const root = stage.current;
    const last = previous.current;
    previous.current = step;
    const resume = interrupted.current;
    interrupted.current = null;
    if (!root || last === step || prefersReducedMotion()) return;

    const origin = root.querySelector(`[data-scene="${last}"] [data-cup]`);
    const target = root.querySelector("[data-active] [data-cup]");
    const copy = root.querySelector<SVGSVGElement>("[data-flight]");
    if (!origin || !target || !copy?.animate) return;

    const frame = root.getBoundingClientRect();
    const from = resume ?? position(origin, frame);
    const to = position(target, frame);
    const width = copy.getBoundingClientRect().width;
    if (!from.width || !to.width || !width) return;

    const flight = copy.animate(arc(from, to, width), {
      duration: 450, easing: "cubic-bezier(.32,.04,.17,1)", fill: "both",
    });
    root.dataset.transfer = "";
    // The return flight already carries the finished photo. Keep it in color
    // after landing, until the visitor selects another step.
    if (step === "photo") root.dataset.returnPhoto = "";
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      delete root.dataset.transfer;
      flight.cancel();
      flight.removeEventListener("finish", finish);
      window.removeEventListener("resize", finish);
      motion.removeEventListener("change", finish);
    };
    flight.addEventListener("finish", finish);
    window.addEventListener("resize", finish);
    motion.addEventListener("change", finish);
    return () => {
      // A reversal starts at the current point, not the previous destination.
      if (flight.playState === "running") {
        interrupted.current = position(copy, root.getBoundingClientRect());
      }
      delete root.dataset.returnPhoto;
      finish();
    };
  }, [step]);
  return stage;
}
