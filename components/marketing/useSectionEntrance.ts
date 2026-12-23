import { useEffect, useRef, useState } from "react";

/**
 * `initial` before JavaScript, `waiting` off the screen, `entering` while the
 * choreography runs, `ready` once it is complete and `instant` when the reader
 * was faster or wants no motion. The last two are the final state.
 */
export type EntrancePhase = "initial" | "waiting" | "entering" | "ready" | "instant";

/** The choreography is written in CSS; this is when the active service follows. */
const length = 1400;

/**
 * Runs the entrance of a section when it has really come into view, and again
 * only after it has left the screen completely. A small scroll back and forth
 * at the edge therefore changes nothing.
 */
export function useSectionEntrance<T extends HTMLElement>() {
  const section = useRef<T>(null);
  const [phase, setPhase] = useState<EntrancePhase>("initial");

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let entered = false;

    /** Any use of the section ends the wait at once. */
    function skip() {
      window.clearTimeout(timer);
      entered = true;
      setPhase("instant");
    }

    if (typeof IntersectionObserver === "undefined") {
      timer = window.setTimeout(skip);
      return () => window.clearTimeout(timer);
    }

    const arrival = new IntersectionObserver(
      (entries) => {
        const { isIntersecting } = entries[entries.length - 1];
        if (entered) return;
        if (motion.matches || root.matches(":has(:focus-visible)")) return skip();
        if (!isIntersecting) return setPhase("waiting");
        entered = true;
        setPhase("entering");
        timer = window.setTimeout(() => setPhase("ready"), length);
      },
      // A good fifth of the screen has to be filled before it begins.
      { rootMargin: "0px 0px -22% 0px" },
    );
    const departure = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting || !entered) return;
      if (motion.matches || root.matches(":has(:focus-visible)")) return;
      window.clearTimeout(timer);
      entered = false;
      setPhase("waiting");
    });

    arrival.observe(root);
    departure.observe(root);
    root.addEventListener("focusin", skip);
    root.addEventListener("click", skip);
    motion.addEventListener("change", skip);
    return () => {
      arrival.disconnect();
      departure.disconnect();
      window.clearTimeout(timer);
      root.removeEventListener("focusin", skip);
      root.removeEventListener("click", skip);
      motion.removeEventListener("change", skip);
    };
  }, []);

  return { section, phase };
}
