import { smooth } from "@/components/marketing/geometry";
import { isSettled, spring, stepSpring } from "@/lib/motion";
import type { ScenePart } from "./authScene";

/**
 * The heading of one page turns into that of the other. Both end in the same
 * words: these glide to their new place, only the word before them changes. It
 * rolls like the figures of a counter, upwards to the sign-up page and
 * downwards back. Whole words only, so letter shapes and spacing stay intact.
 */
export function createTitle(shell: HTMLElement): ScenePart {
  const title = shell.querySelector<HTMLElement>("[data-title]")!;
  const words = Array.from(title.querySelectorAll<HTMLElement>("[data-word]"));
  const shared = Array.from(title.querySelectorAll("em"));
  const leads = Array.from(title.querySelectorAll<HTMLElement>("[data-lead]"));
  const parts = [...words, ...shared, ...leads];
  const turn = spring(); /* 0 is the first heading, 1 the second */
  let places = shared.map(() => ({ x: 0, y: 0 }));
  let live = false;

  return {
    measure() {
      places = shared.map((node) => ({ x: node.offsetLeft, y: node.offsetTop }));
    },

    step({ goal, shown, wide }, dt) {
      if (!live) {
        Object.assign(turn, spring(shown));
        live = true;
      }
      // Beside the panel the old heading stays whole until it is covered. On a
      // phone it is in full view and answers at once.
      const target = wide ? shown : goal;
      stepSpring(turn, target, wide ? 92 : 130, 0.78, dt);
      const at = turn.value;

      words.forEach((word, i) => {
        const away = i ? 1 - smooth((at - 0.3) / 0.7) : smooth(at / 0.7);
        word.style.transform = `translateY(${((i ? 118 : -118) * away).toFixed(1)}%)`;
        word.style.visibility = away < 1 ? "visible" : "hidden";
      });

      // One of the two copies is on the screen, at the place both agree on.
      const x = places[0].x + (places[1].x - places[0].x) * at;
      const y = places[0].y + (places[1].y - places[0].y) * at;
      shared.forEach((node, i) => {
        node.style.visibility = i === shown ? "visible" : "hidden";
        node.style.transform =
          `translate(${(x - places[i].x).toFixed(2)}px, ${(y - places[i].y).toFixed(2)}px)` +
          ` skewX(${(-1.6 * turn.velocity).toFixed(2)}deg)`;
      });

      // Never two sentences on top of each other.
      leads.forEach((lead, i) => {
        const here = smooth(((i ? at : 1 - at) - 0.52) / 0.48);
        lead.style.visibility = here ? "visible" : "hidden";
        lead.style.opacity = here.toFixed(3);
        lead.style.transform = `translateY(${((i ? 8 : -8) * (1 - here)).toFixed(1)}px)`;
      });
      return !isSettled(turn, target, 0.002);
    },

    clear() {
      live = false;
      for (const { style } of parts) {
        style.transform = style.visibility = style.opacity = "";
      }
    },
  };
}
