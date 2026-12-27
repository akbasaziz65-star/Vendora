import { prefersReducedMotion } from "@/lib/motion";

/** The question that has just been pressed, as it stood on the screen. */
let origin: { box: DOMRect; at: number; bubble?: HTMLElement } | undefined;

/** Call it with the pressed button right before its question is sent. */
export function sendFrom(button: HTMLElement) {
  origin = { box: button.getBoundingClientRect(), at: performance.now() };
}

/**
 * Ref callback for the bubble of a question on its way. A suggestion does not
 * appear a second time: it leaves its place, turns into the bubble and lands.
 * A copy over the page makes the trip, because the list of messages would cut
 * the bubble off and show a scrollbar for a moment.
 */
export function landBubble(bubble: HTMLElement | null): (() => void) | undefined {
  const from = origin;
  if (!bubble || !from || performance.now() - from.at > 500 || prefersReducedMotion()) return undefined;
  // It belongs to the first bubble that asks for it.
  from.bubble ??= bubble;
  if (from.bubble !== bubble) return undefined;

  let copy: HTMLElement | undefined;
  // It takes the place of the entrance that a typed question has.
  bubble.style.animation = "none";
  // One frame later the list has scrolled down to the bubble.
  const frame = requestAnimationFrame(() => {
    const to = bubble.getBoundingClientRect();
    if (!to.width || !to.height) return;
    copy = bubble.cloneNode(true) as HTMLElement;
    copy.setAttribute("aria-hidden", "true");
    Object.assign(copy.style, {
      position: "fixed",
      zIndex: "30",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      maxWidth: "none",
      margin: "0",
      transformOrigin: "0 0",
      pointerEvents: "none",
    });
    document.body.append(copy);

    const { box } = from;
    const timing = { duration: 560, easing: "cubic-bezier(.3,.1,.15,1)" };
    bubble.animate([{ opacity: 0 }, { opacity: 0 }], timing);
    const trip = copy.animate(
      [
        {
          opacity: 0,
          transform: `translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${box.width / to.width}, ${box.height / to.height})`,
        },
        { opacity: 1, offset: 0.22 },
        { opacity: 1, transform: "none" },
      ],
      timing,
    );
    trip.onfinish = trip.oncancel = () => copy?.remove();
  });

  return () => {
    cancelAnimationFrame(frame);
    // The answer was faster than the trip: the stored bubble is there already.
    copy?.animate({ opacity: 0 }, { duration: 140, fill: "forwards" }).finished.then(() => copy?.remove(), () => copy?.remove());
  };
}
