import { boxIn, clamp } from "@/components/marketing/geometry";
import { isSettled, spring, stepSpring } from "@/lib/motion";
import type { Spring } from "@/lib/motion";
import type { ScenePart } from "./authScene";
import { createSeal } from "./sealMotion";

/**
 * How the four small cards lie behind the sales card, in the order of the
 * markup. `edge` px of each stay in sight beside it, `y` is the distance of
 * their middles, `turn` is in degrees and `arc` the height of the way there.
 * `depth` says how much a card feels the movement of the panel.
 */
const deck = [
  { edge: 14, y: -64, turn: -8, arc: -30, depth: 1.2 },
  { edge: 17, y: -36, turn: 7, arc: -36, depth: 0.8 },
  { edge: 18, y: 42, turn: 6, arc: 26, depth: 1 },
  { edge: 13, y: 72, turn: -7, arc: 34, depth: 1.4 },
];

/** Stiffness and damping ratio. */
type Feel = readonly [number, number];
const gather: Feel = [210, 0.95];
const fan: Feel = [150, 0.58];
const press: Feel = [240, 0.9];
const grow: Feel = [230, 0.5];
const crown: Feel = [200, 0.38]; /* the highest bar swings longest */

/** Part of the way that is left when the first to the last card opens. */
const opensAt = [0.3, 0.24, 0.17, 0.11];

/**
 * The product on the panel. While the panel travels the cards gather into a
 * deck behind the sales card and its bars duck; before it arrives they fan out
 * again, first on the side that leads. Everything else hangs on the panel at a
 * depth of its own and follows its weight.
 *
 * Only `transform` and `scale` are written here. `translate` and `rotate`
 * belong to the pointer (lookMotion.ts), the cards inside to the entrance.
 */
export function createDeck(shell: HTMLElement): ScenePart {
  const panel = shell.querySelector<HTMLElement>("[data-panel]")!;
  const layer = (name: string) => panel.querySelector<HTMLElement>(`[data-${name}]`)!;
  const stage = layer("stage");
  const sales = layer("sales");
  const far = layer("far");
  const near = layer("near");
  const seal = layer("seal");
  const headline = layer("headline");
  const slogan = headline.querySelector("em")!;
  const star = createSeal(seal);

  const cards = Array.from(stage.querySelectorAll("li"), (node, i) => ({
    ...deck[i],
    node,
    x: 0, /* of its middle in the deck, like `y` */
    home: { x: 0, y: 0 }, /* from the sales card to its own place */
    open: spring(1),
  }));
  const bars = Array.from(
    stage.querySelectorAll<HTMLElement>('[role="img"] span > span'),
    (node) => ({ node, highest: "highlight" in node.dataset, level: spring(1) }),
  );
  const lag = spring(); /* the weight of everything on the panel */
  const swing = spring(); /* turn of the sales card */
  const bend = spring(1); /* side of the arcs */

  return {
    measure(wide) {
      if (!wide) return;
      const center = (node: HTMLElement) => {
        const box = boxIn(stage, node);
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      };
      const middle = center(sales);
      for (const card of cards) {
        const { x, y } = center(card.node);
        card.home = { x: x - middle.x, y: y - middle.y };
        const under = (sales.offsetWidth - card.node.offsetWidth) / 2;
        card.x = Math.sign(card.home.x) * (under + card.edge);
      }
    },

    step({ at, goal, shown, pace, push, time, wide }, dt) {
      if (!wide) return false;
      const left = Math.abs(goal - at);
      const leads = goal ? -1 : 1; /* side of the panel that goes first */
      let still = true;
      const move = (state: Spring, target: number, how: Feel, tolerance: number) => {
        stepSpring(state, target, ...how, dt);
        if (!isSettled(state, target, tolerance)) still = false;
        return state.value;
      };

      const drag = move(lag, pace, [130, 0.5], 0.004);
      const bent = move(bend, goal ? 1 : -0.7, [170, 1], 0.01);

      let spread = 0;
      for (const card of cards) {
        const { home, node, open } = card;
        // Upwards first on the way to the sign-up page, downwards on the way
        // back, so the return is not the same film played in reverse.
        const second = Number(goal ? home.y > 0 : home.y < 0);
        const turn = 2 * Number(Math.sign(home.x) !== leads) + second;
        const tucked = time > 0.015 + 0.04 * turn && left > opensAt[turn];
        const o = move(open, tucked ? 0 : 1, tucked ? gather : fan, 0.002);
        const away = 1 - o;
        spread += o / cards.length;

        const x = away * (card.x - home.x) + 12 * card.depth * drag;
        const y = away * (card.y - home.y) + 4 * o * away * card.arc * bent;
        node.style.transform =
          `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` +
          ` rotate(${(away * card.turn + 0.5 * open.velocity * Math.sign(home.x)).toFixed(2)}deg)` +
          ` scale(${(1 - 0.12 * away).toFixed(4)})` +
          ` skewY(calc(var(--skew) * ${o.toFixed(3)}))`;
      }

      // Waiting for a page that takes longer: the bars say so.
      const late = goal !== shown && time > 0.9;
      bars.forEach(({ node, highest, level }, i) => {
        const order = goal ? i : bars.length - 1 - i;
        const down = time > 0.03 + 0.018 * order && left > 0.22 - 0.022 * order;
        const ducked = late ? 0.5 + 0.2 * Math.sin(7 * time - 0.9 * i) : 0.36 + 0.07 * ((3 * i) % 4);
        const size = move(level, down ? ducked : 1, down ? press : highest ? crown : grow, 0.004);
        node.style.scale = `1 ${Math.max(0.05, size).toFixed(4)}`;
      });

      const gathered = 1 - spread;
      const angle = move(swing, 15 * pace, [105, 0.45], 0.12);
      sales.style.transform =
        `translate(${(5 * drag).toFixed(2)}px, ${(-7 * gathered).toFixed(2)}px)` +
        ` rotateY(${angle.toFixed(2)}deg) rotateX(${(-3 * pace * pace).toFixed(2)}deg)` +
        ` scale(${(1 - 0.06 * gathered).toFixed(4)})`;

      headline.style.transform = `translateX(${(12 * drag).toFixed(2)}px) scale(${(1 - 0.035 * gathered).toFixed(4)})`;
      headline.style.opacity = clamp(1 - 0.4 * gathered).toFixed(3);
      slogan.style.transform = `translateX(${(14 * drag).toFixed(2)}px) skewX(${(-3 * drag).toFixed(2)}deg)`;

      // The lines lie behind everything and lose height like a flat ring.
      far.style.transform =
        `translateX(${(26 * drag).toFixed(2)}px) rotate(${(-3 * drag).toFixed(2)}deg)` +
        ` scale(${(1 + 0.03 * gathered).toFixed(4)}, ${(1 - 0.2 * gathered).toFixed(4)})`;
      near.style.transform = `translate(${(-16 * drag).toFixed(2)}px, ${(-6 * gathered).toFixed(2)}px) rotate(${(-2 * drag).toFixed(2)}deg)`;

      seal.style.transform = `translateX(${(-9 * drag).toFixed(2)}px) rotate(${(8 * drag).toFixed(2)}deg)`;
      star.carry(at, push);
      return !still;
    },

    clear() {
      star.release();
      Object.assign(lag, spring());
      Object.assign(swing, spring());
      for (const { node, open } of cards) {
        Object.assign(open, spring(1));
        node.style.transform = "";
      }
      for (const { node, level } of bars) {
        Object.assign(level, spring(1));
        node.style.scale = "";
      }
      for (const { style } of [sales, headline, slogan, far, near, seal]) {
        style.transform = style.opacity = "";
      }
    },
  };
}
