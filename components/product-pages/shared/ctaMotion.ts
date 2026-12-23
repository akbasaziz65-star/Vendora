import { createPanelStroke } from "@/components/marketing/panelStroke";
import { watchScene } from "@/components/marketing/watchScene";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

/** ms after the panel has come into view. PageCTA.module.css has the texts. */
const starAt = 380;
/** Units of the drawing from the place of the star to above the panel. */
const above = 66;

/** A star on a thread: let down from the edge, then a real pendulum. */
function createPendant(group: SVGGElement) {
  const drop = spring();
  const turn = spring();

  function draw() {
    group.setAttribute(
      "transform",
      `translate(0 ${drop.value.toFixed(2)}) rotate(${turn.value.toFixed(2)})`,
    );
  }

  function rest() {
    loop.stop();
    Object.assign(drop, spring());
    Object.assign(turn, spring());
    group.removeAttribute("transform");
  }

  const loop = createLoop((dt) => {
    stepSpring(drop, 0, 110, 0.42, dt);
    stepSpring(turn, 0, 62, 0.12, dt);
    if (isSettled(drop, 0, 0.05) && isSettled(turn, 0, 0.05)) {
      rest();
      return false;
    }
    draw();
    return true;
  });

  return {
    rest,
    hide() {
      loop.stop();
      Object.assign(drop, spring(-above));
      Object.assign(turn, spring());
      draw();
    },
    /** Degrees per second. Positive swings the star to the left. */
    push(force: number) {
      turn.velocity += force;
      loop.start();
    },
  };
}

/**
 * Connects the first button of the panel with the drawings around it, as the
 * field does at the end of the home page: the outline leaves the edge next to
 * the button, closes on the far side, and the star feels the pointer.
 */
export function watchCta(panel: HTMLDivElement | null) {
  const star = panel?.querySelector<SVGGElement>("[data-pendant]");
  const outline = panel?.querySelector<SVGSVGElement>("svg[data-stroke]");
  const button = panel?.querySelector<HTMLAnchorElement>("[data-actions] a");
  if (!panel || !star || !outline || !button) return undefined;

  const target = button;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pendant = createPendant(star);
  const stroke = createPanelStroke(panel, outline);
  let timer = 0;

  const unwatch = watchScene(panel, {
    amount: 0.35,
    rewind() {
      window.clearTimeout(timer);
      pendant.hide();
    },
    play() {
      timer = window.setTimeout(() => pendant.push(100), starAt);
    },
    finish() {
      window.clearTimeout(timer);
      // The reader was faster: it still comes in, but at once.
      if (motion.matches) pendant.rest();
      else pendant.push(60);
    },
  });

  function enter(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    stroke.draw(target);
    if (motion.matches) return;
    const { left, width } = target.getBoundingClientRect();
    pendant.push(event.clientX < left + width / 2 ? -75 : 75);
  }
  function leave() {
    if (!target.matches(":focus-visible")) stroke.erase();
  }
  function focus() {
    if (!target.matches(":focus-visible")) return;
    stroke.draw(target);
    if (!motion.matches) pendant.push(75);
  }
  function blur() {
    if (!target.matches(":hover")) stroke.erase();
  }

  target.addEventListener("pointerenter", enter);
  target.addEventListener("pointerleave", leave);
  target.addEventListener("focus", focus);
  target.addEventListener("blur", blur);
  return () => {
    window.clearTimeout(timer);
    unwatch();
    pendant.rest();
    stroke.destroy();
    target.removeEventListener("pointerenter", enter);
    target.removeEventListener("pointerleave", leave);
    target.removeEventListener("focus", focus);
    target.removeEventListener("blur", blur);
  };
}
