import { clamp } from "@/components/marketing/geometry";
import { createLoop, isSettled, spring, stepSpring, type SpringTuning } from "@/lib/motion";
import type { Spring } from "@/lib/motion";

/** The ring of globals.css is 3px wide, this is its middle. */
const edge = 1.5;
const front: SpringTuning = [520, 0.8];
const rear: SpringTuning = [240, 0.84];

const jump = (state: Spring, value: number) => Object.assign(state, spring(value));

/**
 * Details of the fields that need more than a stylesheet.
 *
 * The focus ring of the browser is there at once, as always. On top of it a
 * second ring flows from the last field into the new one and disappears when
 * both are the same line. The first one opens from the spot that was pressed.
 *
 * The eye of the password blinks after the field has already changed. Neither
 * of them reads or keeps a value.
 */
export function attachFields(shell: HTMLElement) {
  const main = shell.querySelector("main")!;
  const ring = main.querySelector<SVGRectElement>("[data-ring] rect")!;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const left = spring();
  const right = spring();
  const top = spring();
  const bottom = spring();
  const light = spring();
  let field: HTMLElement | undefined;
  let downwards = true;
  let pressed: number | undefined;

  const onTheWay = () => shell.dataset.crossing === "moving";
  const isField = (target: EventTarget | null): target is HTMLInputElement =>
    target instanceof HTMLInputElement && target.type !== "checkbox";

  /** Outline of a field inside `main`, as it is on the screen right now. */
  function outline(node: HTMLElement) {
    const base = main.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return {
      left: box.left - base.left - edge,
      right: box.right - base.left + edge,
      top: box.top - base.top - edge,
      bottom: box.bottom - base.top + edge,
    };
  }

  function hide() {
    jump(light, 0);
    ring.style.visibility = "";
  }

  const loop = createLoop((dt) => {
    if (field && !field.isConnected) field = undefined;
    let there = false;
    if (field) {
      const to = outline(field);
      stepSpring(top, to.top, ...(downwards ? rear : front), dt);
      stepSpring(bottom, to.bottom, ...(downwards ? front : rear), dt);
      stepSpring(left, to.left, 330, 0.86, dt);
      stepSpring(right, to.right, 330, 0.86, dt);
      there =
        isSettled(top, to.top, 0.4) &&
        isSettled(bottom, to.bottom, 0.4) &&
        isSettled(left, to.left, 0.4) &&
        isSettled(right, to.right, 0.4);
    }
    stepSpring(light, field ? 1 : 0, 260, 1, dt);
    if (there || (!field && light.value < 0.03)) {
      hide();
      return false;
    }
    const width = Math.max(6, right.value - left.value);
    const height = Math.max(6, bottom.value - top.value);
    ring.setAttribute("x", left.value.toFixed(2));
    ring.setAttribute("y", top.value.toFixed(2));
    ring.setAttribute("width", width.toFixed(2));
    ring.setAttribute("height", height.toFixed(2));
    ring.style.opacity = clamp(light.value).toFixed(3);
    ring.style.visibility = "visible";
    return true;
  });

  function enter({ target }: FocusEvent) {
    // While the page changes the fields are on the move themselves.
    if (!isField(target) || reduced.matches || onTheWay()) return;
    const to = outline(target);
    if (light.value < 0.03) {
      const spot = clamp(pressed ?? 0, to.left + 26, to.right - 26);
      jump(left, spot - 24);
      jump(right, spot + 24);
      jump(top, to.top);
      jump(bottom, to.bottom);
      jump(light, 0.5);
    }
    downwards = to.top >= top.value;
    field = target;
    loop.start();
  }

  function leave({ target }: FocusEvent) {
    if (!isField(target) || field !== target) return;
    field = undefined;
    if (reduced.matches || onTheWay()) return hide();
    // At rest the ring is not drawn. It takes over where the browser stops.
    if (light.value < 0.03) {
      const from = outline(target);
      jump(left, from.left);
      jump(right, from.right);
      jump(top, from.top);
      jump(bottom, from.bottom);
      jump(light, 1);
    }
    loop.start();
  }

  function press(event: PointerEvent) {
    pressed = event.clientX - main.getBoundingClientRect().left;
  }
  function forget() {
    pressed = undefined;
  }

  function blink({ target }: MouseEvent) {
    const button = target instanceof Element && target.closest('[aria-controls="password"]');
    if (!button || reduced.matches) return;
    button.querySelector("svg")?.animate(
      { transform: ["scaleY(1)", "scaleY(0.1)", "scaleY(1)"], offset: [0, 0.38, 1] },
      { duration: 340, easing: "cubic-bezier(.3, .1, .3, 1)" },
    );
  }

  main.addEventListener("focusin", enter);
  main.addEventListener("focusout", leave);
  main.addEventListener("pointerdown", press);
  main.addEventListener("keydown", forget);
  main.addEventListener("click", blink);
  return () => {
    loop.stop();
    hide();
    main.removeEventListener("focusin", enter);
    main.removeEventListener("focusout", leave);
    main.removeEventListener("pointerdown", press);
    main.removeEventListener("keydown", forget);
    main.removeEventListener("click", blink);
  };
}
