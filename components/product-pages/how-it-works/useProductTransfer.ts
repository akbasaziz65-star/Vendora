import { useLayoutEffect, useRef } from "react";
import { createCupFlight, type CupFlight } from "./cupFlight";
import { writeNote } from "./pencilMotion";
import type { StepId } from "./stepLinks";

/**
 * Connects the stage of the demo to the movements that need its layout: the
 * flight of the product and the pencil that writes the seller's note. React
 * only says which step is shown.
 */
export function useProductTransfer(step: StepId | undefined) {
  const stage = useRef<HTMLDivElement>(null);
  const flight = useRef<CupFlight | null>(null);

  useLayoutEffect(() => {
    if (!stage.current) return;
    const cup = createCupFlight(stage.current);
    flight.current = cup;
    return () => {
      flight.current = null;
      cup.destroy();
    };
  }, []);

  // Before the first frame of the new step, so the cup never blinks.
  useLayoutEffect(() => {
    flight.current?.select(step);
    if (step !== "review" || !stage.current) return;
    return writeNote(stage.current);
  }, [step]);

  return stage;
}
