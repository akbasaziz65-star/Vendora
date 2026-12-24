import { createGlide } from "@/components/marketing/glide";
import { createLoop } from "@/lib/motion";

type Wheel = {
  digit: number;
  /** Position in digits. It may run past 9 and below 0. */
  turn: ReturnType<typeof createGlide>;
  /** Seconds until it starts. */
  wait: number;
};

/** Rows of a strip in Metric.tsx, and the height of one in em. */
const rowCount = 21;
const rowHeight = 1.2;
const easing = "cubic-bezier(.2,.7,.2,1)";

const wrap = (value: number) => ((value % 10) + 10) % 10;
const amountIn = (root: HTMLElement) => Number((root.dataset.value ?? "").replace(/\D/g, ""));
const matrixOf = (node: Element) => new DOMMatrixReadOnly(getComputedStyle(node).transform);

/** The next position that shows `digit`, going up or down from `from`. */
function nextStop(from: number, digit: number, up: boolean) {
  const steps = up ? wrap(digit - from) : wrap(from - digit);
  // A hair past the digit is no reason for a whole turn.
  const way = steps > 9.98 ? 0 : steps;
  return Math.round(from + (up ? way : -way));
}

/**
 * Ref callback for Metric. React writes the new number, this turns the wheels
 * that differ from where they are right now. It reads the layout only when the
 * number changes, and the frame loop sleeps in between.
 */
export function watchMetric(node: HTMLSpanElement | null): (() => void) | undefined {
  if (!node) return undefined;
  const root = node;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wheels = new Map<HTMLElement, Wheel>();
  let amount = amountIn(root);
  /** Left edge of every character, and the width of the box they stand in. */
  let places = new Map<HTMLElement, number>();
  let room = 0;

  const strips = () => root.querySelectorAll<HTMLElement>("[data-digit]");

  function add(strip: HTMLElement) {
    const digit = Number(strip.dataset.digit);
    const wheel: Wheel = { digit, turn: createGlide(digit), wait: 0 };
    wheels.set(strip, wheel);
    return wheel;
  }

  function measure() {
    places = new Map();
    for (const part of root.querySelectorAll<HTMLElement>("[data-part]")) {
      places.set(part, root.offsetLeft + part.offsetLeft);
    }
    room = root.offsetParent?.clientWidth ?? 0;
  }

  function show(strip: HTMLElement, { turn }: Wheel) {
    // At rest the style that React wrote takes over again.
    strip.style.transform = turn.resting
      ? ""
      : `translateY(${(-rowHeight * (10 + wrap(turn.value))).toFixed(3)}em)`;
  }

  const loop = createLoop((dt) => {
    let busy = false;
    for (const [strip, wheel] of wheels) {
      if (wheel.turn.resting) continue;
      busy = true;
      if (wheel.wait > 0) {
        wheel.wait -= dt;
        continue;
      }
      wheel.turn.step(dt);
      show(strip, wheel);
    }
    return busy;
  });

  /** Where the first roll is at this moment, if it is still running. */
  function takeOver() {
    const rolled = new Map<HTMLElement, number>();
    if (root.dataset.live !== undefined) return rolled;
    for (const strip of strips()) {
      if (!strip.getAnimations().length) continue;
      const row = strip.offsetHeight / rowCount;
      if (row) rolled.set(strip, -matrixOf(strip).m42 / row - 10);
    }
    root.dataset.live = "";
    return rolled;
  }

  function change() {
    const next = amountIn(root);
    const up = next > amount;
    amount = next;

    const before = places;
    const roomBefore = room;
    measure();
    for (const strip of wheels.keys()) if (!strip.isConnected) wheels.delete(strip);

    if (motion.matches) {
      loop.stop();
      for (const strip of strips()) {
        add(strip);
        strip.style.transform = "";
      }
      return;
    }

    // Read first: characters on the way to another place start from there.
    const shifts = [...places].map(([part, left]) => {
      const last = before.get(part);
      if (last === undefined) return { part, fresh: before.size > 0, by: 0 };
      const by = roomBefore === room ? last - left : 0;
      return { part, fresh: false, by: by ? by + matrixOf(part).m41 : 0 };
    });
    const rolled = takeOver();

    let turning = 0;
    for (const strip of strips()) {
      const wheel = wheels.get(strip);
      if (!wheel) {
        add(strip);
        continue;
      }
      const digit = Number(strip.dataset.digit);
      const start = rolled.get(strip);
      if (start !== undefined) wheel.turn.set(start);
      else if (wheel.digit === digit) continue;

      wheel.digit = digit;
      wheel.wait = wheel.turn.resting ? turning++ * 0.045 : 0;
      const { value } = wheel.turn;
      const stop = nextStop(value, digit, up);
      // A long way takes a little longer, so all of them slow down alike.
      wheel.turn.go(stop, 0.5 + 0.03 * Math.abs(stop - value));
      show(strip, wheel);
    }

    for (const { part, fresh, by } of shifts) {
      if (fresh) {
        part.animate(
          [{ opacity: 0, transform: "translateY(45%)" }, { opacity: 1, transform: "none" }],
          { duration: 420, easing },
        );
      } else if (Math.abs(by) > 0.5) {
        part.animate([{ transform: `translateX(${by.toFixed(1)}px)` }, { transform: "none" }], {
          duration: 480,
          easing,
        });
      }
    }
    loop.start();
  }

  for (const strip of strips()) add(strip);
  const changes = new MutationObserver(change);
  changes.observe(root, { attributes: true, attributeFilter: ["data-value"] });
  // Reports once at the start and after a new font or size: layout is ready
  // then, so measuring costs nothing.
  const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
  sizes?.observe(root);

  return () => {
    loop.stop();
    changes.disconnect();
    sizes?.disconnect();
    delete root.dataset.live;
    for (const strip of wheels.keys()) strip.style.transform = "";
  };
}
