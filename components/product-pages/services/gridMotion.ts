import { createGlide } from "@/components/marketing/glide";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import { createCardOutline } from "./cardOutline";

/**
 * Springs of the four edges. An edge that runs ahead is stiffer than one that
 * is drawn along, so a surface stretches a little in the direction in which it
 * goes. Up and down all cards share one spring: their gaps stay equal and the
 * open card seems to push the next row.
 */
const ahead = { stiffness: 215, ratio: 0.82 };
const behind = { stiffness: 140, ratio: 0.88 };
const vertical = { stiffness: 170, ratio: 0.87 };

const sides = ["left", "top", "right", "bottom"] as const;
type Edges = Record<(typeof sides)[number], number>;

const detailStyles = ["display", "position", "inset", "width", "margin", "translate", "opacity"];

const px = (value: number) => `${value.toFixed(2)}px`;

/**
 * One card. The layout is final from the first moment on; what moves is only
 * what the reader sees: the surface with its four edges, the texts that follow
 * the left edge, the toggle that follows the right one, and the clip that lets
 * nothing look out of the surface. Texts and corners are never stretched.
 */
function createCard(root: HTMLElement) {
  const part = (name: string) =>
    root.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const item = root.parentElement ?? root;
  const button = root.querySelector("button[aria-expanded]")!;
  const [paper, focus, body, head, panel, stage] = [
    "paper", "focus", "body", "head", "panel", "stage",
  ].map(part);
  const details = [panel, stage].filter(Boolean);
  const starts = root.querySelectorAll<HTMLElement>("[data-start]");
  const ends = root.querySelectorAll<HTMLElement>("[data-end]");

  /** How far each edge still is from its place. */
  const edges = { left: spring(), top: spring(), right: spring(), bottom: spring() };
  const fade = createGlide(1);
  let open = isOpen();
  const outline = createCardOutline(root.querySelector("svg")!, open);

  let size = { width: 0, height: 0 };
  let headHeight = 0;
  let seen: Edges | undefined;
  let leads = { left: false, right: false };
  let moving = false;
  let leaving = false;

  function isOpen() {
    return button.getAttribute("aria-expanded") === "true";
  }

  /** The pointer, measured from the surface that the reader sees. */
  function pointIn({ clientX, clientY }: PointerEvent) {
    const box = root.getBoundingClientRect();
    return {
      x: clientX - box.left - edges.left.value,
      y: clientY - box.top - edges.top.value,
    };
  }

  function surface() {
    const { left, top, right, bottom } = edges;
    return {
      x: left.value,
      y: top.value,
      width: size.width - left.value + right.value,
      height: size.height - top.value + bottom.value,
    };
  }

  /** Puts the details of a closed card back under the control of the styles. */
  function release() {
    leaving = false;
    delete root.dataset.leaving;
    panel.inert = false;
    for (const detail of details) {
      for (const name of detailStyles) detail.style.removeProperty(name);
    }
  }

  function paint() {
    const { left, top, right, bottom } = edges;
    const shift = `${px(left.value)} ${px(top.value)}`;
    if (moving) {
      // The surface includes the 1px border around the card.
      const [t, r, b, l] = [top.value - 1, -right.value - 1, -bottom.value - 1, left.value - 1];
      const inset = `${px(t)} ${px(r)} ${px(b)} ${px(l)}`;
      paper.style.inset = inset;
      body.style.clipPath = `inset(${inset} round 28px)`;
      focus.style.inset = `${px(t)} ${px(r)} auto ${px(l)}`;
      focus.style.height = px(headHeight + 2);
      for (const start of starts) start.style.translate = shift;
      for (const end of ends) end.style.translate = `${px(right.value)} ${px(top.value)}`;
    }
    if (leaving || fade.value < 1) {
      for (const detail of details) {
        detail.style.opacity = fade.value.toFixed(3);
        // What leaves stays on its card and is drawn up a little.
        if (leaving) {
          detail.style.translate = `${px(left.value)} ${px(top.value - 16 * (1 - fade.value))}`;
        }
      }
    }
  }

  function settle() {
    moving = false;
    for (const side of sides) Object.assign(edges[side], spring());
    paper.style.inset = focus.style.inset = focus.style.height = "";
    body.style.clipPath = item.style.zIndex = "";
    for (const element of [...starts, ...ends]) element.style.translate = "";
    outline.follow(surface(), false);
  }

  return {
    root,
    panel,
    get open() {
      return open;
    },
    get moving() {
      return moving;
    },

    /** Where the surface is on the screen right now, also in mid-flight. */
    look() {
      const box = root.getBoundingClientRect();
      seen = {
        left: box.left + edges.left.value,
        top: box.top + edges.top.value,
        right: box.right + edges.right.value,
        bottom: box.bottom + edges.bottom.value,
      };
    },

    /**
     * Reads where the details are and returns a function that takes them out of
     * the layout without moving them. This happens before the state changes:
     * they are never `display: none`, so their animations stop where they are
     * and go on from there if the reader changes their mind.
     */
    hold() {
      const box = root.getBoundingClientRect();
      const places = details.map((detail) => detail.getBoundingClientRect());
      return () => {
        leaving = true;
        root.dataset.leaving = "";
        panel.inert = true;
        details.forEach((detail, i) => {
          Object.assign(detail.style, {
            display: "block",
            position: "absolute",
            inset: "auto",
            left: px(places[i].left - box.left - 1),
            top: px(places[i].top - box.top - 1),
            width: px(places[i].width),
            margin: "0",
            translate: "0 0",
          });
        });
      };
    },

    /** Takes over the new state. Details that come back rejoin the layout. */
    change() {
      if (isOpen() === open) return;
      open = !open;
      if (open) {
        if (leaving) release();
        if (fade.value < 1) fade.go(1, 0.26);
        outline.open();
      } else {
        fade.go(0, 0.28);
        outline.close();
      }
    },

    /** Reads the new layout and how far the surface is from it. */
    measure() {
      const box = item.getBoundingClientRect();
      size = box;
      headHeight = head.offsetHeight;
      if (seen) {
        for (const side of sides) edges[side].value = seen[side] - box[side];
        seen = undefined;
      }
      leads = { left: edges.left.value > 0, right: edges.right.value < 0 };
    },

    /** Shows the surface where it was a moment ago and lets go of it. */
    depart() {
      const restless = sides.some((side) => !isSettled(edges[side], 0, 0.25));
      if (moving && !restless) settle();
      moving = restless;
      // The open card passes over the others, a closing one under them.
      if (moving) item.style.zIndex = open ? "3" : leaving ? "0" : "1";
      paint();
      outline.follow(surface(), moving);
    },

    step(dt: number) {
      if (moving) {
        for (const side of ["left", "right"] as const) {
          const { stiffness, ratio } = leads[side] ? ahead : behind;
          stepSpring(edges[side], 0, stiffness, ratio, dt);
        }
        for (const side of ["top", "bottom"] as const) {
          stepSpring(edges[side], 0, vertical.stiffness, vertical.ratio, dt);
        }
      }
      fade.step(dt);
      paint();
      if (moving) outline.follow(surface(), true);
      if (leaving && fade.resting) {
        release();
        // The scene starts from the beginning when the card opens again.
        if (stage) stage.dataset.play = "waiting";
        fade.set(1);
      } else if (!leaving && fade.resting) {
        for (const detail of details) detail.style.opacity = "";
      }
      if (moving && sides.every((side) => isSettled(edges[side], 0, 0.25))) settle();
      outline.step(dt);
      return moving || !fade.resting || outline.busy;
    },

    enter(event: PointerEvent) {
      if (!moving) size = root.getBoundingClientRect();
      outline.enter(pointIn(event), surface());
    },
    leave(event: PointerEvent) {
      outline.leave(pointIn(event));
    },

    /** Final state at once. */
    finish() {
      open = isOpen();
      seen = undefined;
      if (leaving) {
        release();
        if (stage) stage.dataset.play = "waiting";
      }
      fade.set(1);
      for (const detail of details) detail.style.opacity = "";
      settle();
      outline.finish(open);
    },
  };
}

/**
 * Moves the cards from one arrangement to the next. `capture` runs right before
 * the state changes, `play` right after the new layout is in place. A press in
 * the middle of a movement continues from what is on the screen, with the same
 * speed, so nothing jumps.
 */
export function createGridMotion(list: HTMLElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cards = Array.from(
    list.querySelectorAll<HTMLElement>("[data-service-card]"),
    createCard,
  );
  const listeners = new AbortController();
  const { signal } = listeners;
  let captured = false;
  let viewport = window.innerWidth;

  const loop = createLoop((dt) => {
    let busy = false;
    for (const card of cards) busy = card.step(dt) || busy;
    if (!cards.some((card) => card.moving)) delete list.dataset.moving;
    return busy;
  });

  function finish() {
    loop.stop();
    for (const card of cards) card.finish();
    delete list.dataset.moving;
  }

  for (const card of cards) {
    card.root.addEventListener("pointerenter", (event) => {
      // Touch has no hover. It gets the ink line of the open card.
      if (event.pointerType === "touch" || motion.matches) return;
      card.enter(event);
      loop.start();
    }, { signal });
    card.root.addEventListener("pointerleave", (event) => {
      card.leave(event);
      loop.start();
    }, { signal });
    // Whoever tabs into the details must see them.
    card.panel.addEventListener("focusin", () => {
      if (card.moving) finish();
    }, { signal });
  }
  window.addEventListener("resize", () => {
    // Phones also report a resize when the address bar moves.
    if (window.innerWidth === viewport) return;
    viewport = window.innerWidth;
    finish();
  }, { signal });
  motion.addEventListener("change", finish, { signal });

  return {
    capture() {
      if (motion.matches) return;
      captured = true;
      for (const card of cards) card.look();
      // Read everything first, then change it.
      const holds = cards.filter((card) => card.open).map((card) => card.hold());
      for (const hold of holds) hold();
    },
    play() {
      if (!captured) return finish();
      captured = false;
      for (const card of cards) card.change();
      for (const card of cards) card.measure();
      for (const card of cards) card.depart();
      if (cards.some((card) => card.moving)) list.dataset.moving = "";
      loop.start();
    },
    destroy() {
      listeners.abort();
      finish();
    },
  };
}

export type GridMotion = ReturnType<typeof createGridMotion>;
