import { createGlide } from "@/components/marketing/glide";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

/** Every edge has this one spring, so the gaps between the rows never change. */
const stiffness = 185;
const ratio = 0.8;

/** How far an answer is drawn up while it is not there, in px. */
const lift = 10;

const heldStyles = ["display", "position", "top", "left", "width"];

const px = (value: number) => `${value.toFixed(2)}px`;

/**
 * One question. The layout is final from the first moment on; only the paper
 * with its two edges, the heading and the clip of the answer are moved, so no
 * text is ever stretched and nothing is measured while it runs.
 */
function createRow(root: HTMLElement) {
  const part = (name: string) =>
    root.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const paper = part("paper");
  const head = part("head");
  const answer = part("answer");
  const button = head.querySelector("button")!;

  /** Distance of both edges from their place, in px. */
  const top = spring();
  const bottom = spring();
  const fade = createGlide(1);
  let open = isOpen();
  let seen: { top: number; bottom: number } | undefined;
  let height = 0;
  /** Lower end of the answer, measured from the top of the row. */
  let end = 0;
  let moving = false;
  let leaving = false;

  function isOpen() {
    return button.getAttribute("aria-expanded") === "true";
  }

  /** Puts the answer back under the control of the styles. */
  function release() {
    leaving = false;
    answer.inert = false;
    for (const name of heldStyles) answer.style.removeProperty(name);
  }

  function paint() {
    paper.style.inset = `${px(top.value)} 0 ${px(-bottom.value)}`;
    head.style.translate = `0 ${px(top.value)}`;
    if (!open && !leaving) return;
    const shift = top.value - lift * (1 - fade.value);
    const hidden = Math.max(0, end + shift - height - bottom.value);
    answer.style.translate = `0 ${px(shift)}`;
    answer.style.clipPath = `inset(0 0 ${px(hidden)})`;
    answer.style.opacity = fade.value.toFixed(3);
  }

  function rest() {
    moving = false;
    if (leaving) release();
    Object.assign(top, spring());
    Object.assign(bottom, spring());
    fade.set(1);
    paper.style.inset = head.style.translate = "";
    for (const name of ["translate", "clip-path", "opacity"])
      answer.style.removeProperty(name);
  }

  return {
    get open() {
      return open;
    },

    /** Where the edges are on the screen right now, also in mid-flight. */
    look() {
      const box = root.getBoundingClientRect();
      seen = { top: box.top + top.value, bottom: box.bottom + bottom.value };
    },

    /** Takes the answer out of the layout without moving it. */
    hold() {
      const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = answer;
      return () => {
        leaving = true;
        answer.inert = true;
        end = offsetTop + offsetHeight;
        Object.assign(answer.style, {
          display: "block",
          position: "absolute",
          top: `${offsetTop}px`,
          left: `${offsetLeft}px`,
          width: `${offsetWidth}px`,
        });
      };
    },

    /** Takes over the new state. An answer that comes back joins the layout. */
    change() {
      if (isOpen() === open) return;
      open = !open;
      if (open) {
        if (leaving) release();
        else fade.set(0);
        fade.go(1, 0.42);
      } else {
        fade.go(0, 0.24);
      }
    },

    measure() {
      const box = root.getBoundingClientRect();
      height = box.height;
      if (open) end = height;
      if (!seen) return;
      top.value = seen.top - box.top;
      bottom.value = seen.bottom - box.bottom;
      seen = undefined;
    },

    depart() {
      moving = true;
      paint();
    },

    /** False when nothing moves any more. */
    step(dt: number) {
      if (!moving) return false;
      stepSpring(top, 0, stiffness, ratio, dt);
      stepSpring(bottom, 0, stiffness, ratio, dt);
      fade.step(dt);
      if (isSettled(top, 0, 0.2) && isSettled(bottom, 0, 0.2) && fade.resting) {
        rest();
        return false;
      }
      paint();
      return true;
    },

    /** Final state at once. */
    finish() {
      open = isOpen();
      seen = undefined;
      rest();
    },
  };
}

/**
 * Moves the questions when another one opens. `capture` runs right before the
 * state changes, `play` right after the new layout is in place. A press in the
 * middle of a movement goes on from what is on the screen, with its speed.
 */
export function createFaqMotion(list: HTMLElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rows = Array.from(list.children, (row) => createRow(row as HTMLElement));
  let captured = false;

  const loop = createLoop((dt) => {
    let busy = false;
    for (const row of rows) busy = row.step(dt) || busy;
    return busy;
  });

  function finish() {
    loop.stop();
    for (const row of rows) row.finish();
  }

  let width = window.innerWidth;
  function resize() {
    // Phones also report the address bar, which only changes the height.
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    finish();
  }
  window.addEventListener("resize", resize);
  motion.addEventListener("change", finish);

  return {
    capture() {
      if (motion.matches) return;
      captured = true;
      for (const row of rows) row.look();
      // Read everything first, then change it.
      const holds = rows.filter((row) => row.open).map((row) => row.hold());
      for (const hold of holds) hold();
    },
    play() {
      if (!captured) return finish();
      captured = false;
      for (const row of rows) row.change();
      for (const row of rows) row.measure();
      for (const row of rows) row.depart();
      loop.start();
    },
    destroy() {
      finish();
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", finish);
    },
  };
}

export type FaqMotion = ReturnType<typeof createFaqMotion>;
