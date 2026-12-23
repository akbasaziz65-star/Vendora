import { createLoop } from "@/lib/motion";
import { createStepHover } from "./stepHover";
import { createStepRopes } from "./stepRopes";

/** ms from the start of a scene until it hands on, and until it is over. */
const scenes = [
  { handsOn: 1160, length: 2000 },
  { handsOn: 1200, length: 2250 },
  { handsOn: 2000, length: 2400 },
];
/** ms between cards that arrive together, and from arrival to the scene. */
const stagger = 140;
const settle = 840;
/** The longest hover answer of the drawings. */
const echoLength = 1650;
/** Part of a card that has to be visible before it arrives. */
const amount = 0.35;

/**
 * One product travels through the three steps: it stands in the shop window,
 * is photographed, and becomes a draft that the seller signs.
 *
 * `data-step` on each card is what its drawing listens to: `waiting` off the
 * screen, `enter` while it arrives, `act` during its scene, `done` afterwards,
 * `still` for the final state at once. `data-echo` is the answer to a hover; it
 * always runs to its end, so a pointer that leaves early cuts nothing off.
 *
 * All three cards arrive right away. Only their scenes wait for each other:
 * a bead carries the story along a rope to the next card. A card whose
 * neighbour has not been seen starts alone.
 */
export function watchSteps(root: HTMLDivElement | null) {
  if (!root) return undefined;
  const track = root;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const steps = Array.from(track.querySelectorAll<HTMLElement>("ol > li"), (card, index) => ({
    card,
    index,
    started: false,
    entered: false,
    acted: false,
    handedOn: false,
  }));
  type Step = (typeof steps)[number];
  const cards = steps.map(({ card }) => card);
  const timers = new Set<number>();

  function after(ms: number, run: () => void) {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  }

  const hover = createStepHover(track, cards, {
    canMove: () => !motion.matches,
    onEnter(index) {
      const step = steps[index];
      ropes.pluck(index);
      // Whoever points at a card does not have to wait for its turn.
      if (step.entered && !step.acted) act(step);
      else echo(step);
    },
    // A body in braces: as an expression the types of both would be a circle.
    wake() {
      loop.start();
    },
  });
  const ropes = createStepRopes(track, cards, hover.warp);
  const loop = createLoop((dt) => {
    const moving = hover.step(dt);
    const swinging = ropes.step(dt);
    return moving || swinging;
  });

  function echo({ card }: Step) {
    const phase = card.dataset.step;
    if ((phase !== "done" && phase !== "still") || card.dataset.echo !== undefined) return;
    card.dataset.echo = "";
    after(echoLength, () => delete card.dataset.echo);
  }

  function enter(step: Step, order: number) {
    step.started = true;
    step.card.style.setProperty("--wait", `${order * stagger}ms`);
    step.card.dataset.step = "enter";
    after(order * stagger + settle, () => {
      step.entered = true;
      next();
    });
  }

  function act(step: Step) {
    if (step.acted) return;
    step.acted = true;
    step.card.dataset.step = "act";
    const { handsOn, length } = scenes[step.index];
    after(handsOn, () => {
      step.handedOn = true;
      next();
    });
    after(length, () => {
      step.card.dataset.step = "done";
    });
  }

  /** Starts every scene whose turn has come. */
  function next() {
    for (const step of steps) {
      if (!step.entered) continue;
      const before = steps[step.index - 1];
      if (before?.handedOn) {
        ropes.send(before.index, () => act(step));
        loop.start();
      } else if (!before?.started) {
        act(step);
      }
    }
  }

  function clear() {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
    loop.stop();
    for (const { card } of steps) delete card.dataset.echo;
  }

  function rewind() {
    clear();
    hover.reset();
    ropes.reset();
    for (const step of steps) {
      Object.assign(step, { started: false, entered: false, acted: false, handedOn: false });
      step.card.dataset.step = "waiting";
    }
    delete track.dataset.still;
  }

  function finish() {
    if (track.dataset.still !== undefined) return;
    clear();
    track.dataset.still = "";
    for (const step of steps) {
      Object.assign(step, { started: true, entered: true, acted: true, handedOn: true });
      step.card.dataset.step = "still";
    }
    ropes.measure();
    ropes.tie();
    loop.start(); // a hovered card finds its way back
  }

  if (typeof IntersectionObserver === "undefined") {
    finish();
    return () => {
      loop.stop();
      hover.destroy();
    };
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (motion.matches) return finish();
      const whole = entries.filter(({ target }) => target === track).pop();
      if (whole && !whole.isIntersecting && !track.matches(":focus-within")) return rewind();
      // On the screen when the page came alive: do not blink.
      if (whole?.isIntersecting && cards[0].dataset.step === undefined) return finish();

      let order = 0;
      for (const step of steps) {
        const seen = entries.some(
          ({ target, intersectionRatio }) => target === step.card && intersectionRatio >= amount,
        );
        if (seen && step.card.dataset.step === "waiting") enter(step, order++);
      }
    },
    { threshold: [0, amount] },
  );
  const sizes = new ResizeObserver(() => {
    hover.measure();
    ropes.measure();
    ropes.redraw();
  });
  function change() {
    if (motion.matches) {
      finish();
      hover.reset();
    }
  }

  observer.observe(track);
  cards.forEach((card) => observer.observe(card));
  sizes.observe(track);
  track.addEventListener("focusin", finish);
  motion.addEventListener("change", change);
  return () => {
    clear();
    observer.disconnect();
    sizes.disconnect();
    track.removeEventListener("focusin", finish);
    motion.removeEventListener("change", change);
    ropes.reset();
    hover.destroy();
    delete track.dataset.still;
    for (const { card } of steps) {
      delete card.dataset.step;
      card.style.removeProperty("--wait");
    }
  };
}
