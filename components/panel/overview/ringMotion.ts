import { clamp } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createLoop, isSettled, spring, stepSpring, type Spring } from "@/lib/motion";
import type { Channel } from "@/lib/panel/types";
import { untilEntrance } from "./entrance";
import {
  amountAt,
  arcsOf,
  channels,
  gain,
  halfWide,
  loss,
  mixOf,
  nearest,
  pinAngle,
  pinAt,
  weight,
} from "./ringShape";
import { onSignal } from "./signals";
import { watchVisits } from "./visits";

/** Units that the arc in the light steps out of the ring. */
const outward = 2.4;

/** Seconds after the ring has come into view. */
const starts = { first: 0, second: 0.24, pin: 0.36, amount: 0.7 };

function partsOf(chart: HTMLElement) {
  const find = <T extends Element>(name: string) => chart.querySelector<T>(`[data-piece="${name}"]`);
  const web = find<SVGCircleElement>("web");
  const marketplace = find<SVGCircleElement>("marketplace");
  const track = find<SVGCircleElement>("track");
  const glint = find<SVGCircleElement>("glint");
  const stem = find<SVGLineElement>("stem");
  const place = find<HTMLElement>("place");
  const marker = find<HTMLElement>("marker");
  const amount = find<HTMLElement>("amount");
  if (!web || !marketplace || !track || !glint || !stem || !place || !marker || !amount) return undefined;
  return { lines: { web, marketplace }, track, glint, stem, place, marker, amount };
}

function draw({ style }: SVGCircleElement, start: number, length: number, thick: number) {
  if (length <= 0 || thick < 0.05) {
    style.visibility = "hidden";
    return;
  }
  style.visibility = "visible";
  style.strokeWidth = thick.toFixed(2);
  style.strokeDasharray = `${length.toFixed(3)} 200`;
  // One period further on, because a negative offset is not safe everywhere.
  style.strokeDashoffset = (length + 200 - start).toFixed(3);
}

/**
 * Ref callback for SalesRing. React writes the figures into data attributes and
 * draws the finished ring; this moves everything between two of those states.
 *
 * The arcs are never moved on their own. The share, the gap and the fill move,
 * and arcsOf turns them into a ring that is right in every frame: the parts add
 * up and their round ends keep apart. Pin and amount follow the arc as it is
 * now, on springs in degrees, so they stay on their way around the ring and
 * take a new turn from wherever they are.
 *
 * `data-ring` says how far it is: `waiting` (off the screen), `playing` or
 * `still` (nothing to show off: reduced motion, or it was already visible).
 */
export function watchRing(node: HTMLDivElement | null): (() => void) | undefined {
  const parts = node && partsOf(node);
  if (!node || !parts) return undefined;
  const chart = node;
  const { lines, track, glint, stem, place, marker, amount } = parts;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const amounts = () => ({ web: Number(chart.dataset.web), marketplace: Number(chart.dataset.marketplace) });
  let mix = mixOf(amounts());
  let active = chart.dataset.active as Channel;
  /** Someone points at a channel, here, on its name or on one of its sales. */
  let looked = chart.dataset.look === "true";

  const share = createGlide(mix.share);
  const pair = createGlide(mix.pair);
  const full = createGlide(mix.full);
  const grow = { web: createGlide(1), marketplace: createGlide(1) };
  /** 1 in the light, -1 next to it, 0 when nobody points at anything. */
  const stress = { web: spring(), marketplace: spring() };
  const light = createGlide(1);
  let lit = active;

  const pinTurn = spring(pinAngle(arcsOf(mix)[active]));
  const amountTurn = spring(pinTurn.value);
  const pinSize = spring(mix.full);
  const amountSize = spring(mix.full);
  const lift = spring();
  /** 1 when the amount stands above the ring instead of next to its pin. */
  const dock = spring();
  const half = spring(halfWide);
  let docked = false;
  let wide = halfWide;
  let pinShown = true;
  let amountShown = true;

  let begun = false;
  let clock = 0;
  let plan: [number, () => void][] = [];

  const arcsNow = () => arcsOf({ share: clamp(share.value), pair: clamp(pair.value) });

  function render() {
    const arcs = arcsNow();
    const filled = clamp(full.value);
    // One closed ring stays in the middle, there is nothing to step out of.
    const open = clamp(arcs.web.start / 1.6);

    for (const channel of channels) {
      const arc = arcs[channel];
      const drawn = clamp(grow[channel].value) * filled;
      const force = stress[channel].value;
      const born = Math.min(1, 8 * drawn);
      const thick = arc.weight * (1 + (force * (force > 0 ? gain : loss)) / weight) * born;
      draw(lines[channel], arc.start, arc.length * drawn, thick);
      // Along its own middle: the two ends can only get further from the other arc.
      const middle = (2 * Math.PI * (arc.start + arc.length / 2)) / 100;
      const way = outward * Math.max(0, force) * open;
      lines[channel].setAttribute(
        "transform",
        `translate(${(way * Math.cos(middle)).toFixed(2)} ${(way * Math.sin(middle)).toFixed(2)})`,
      );
    }

    const covered = filled * Math.min(clamp(grow.web.value), clamp(grow.marketplace.value));
    track.style.opacity = (1 - covered * covered).toFixed(3);
    track.style.strokeWidth = (4 + (weight - 4) * (1 - filled)).toFixed(2);

    if (light.resting) {
      glint.style.visibility = "hidden";
    } else {
      const arc = arcs[lit];
      const size = Math.min(8, arc.length * 0.4);
      draw(glint, arc.start + light.value * (arc.length - size), size, 5);
      glint.style.opacity = (0.8 * filled * Math.sin(Math.PI * clamp(light.value))).toFixed(3);
      glint.setAttribute("transform", lines[lit].getAttribute("transform") ?? "");
    }

    const pin = pinAt(pinTurn.value, lift.value);
    const text = amountAt(amountTurn.value, half.value, lift.value);
    const values = {
      "--pin-x": pin.x,
      "--pin-y": pin.y,
      "--pin": Math.max(0, pinSize.value),
      "--amount-x": text.x,
      "--amount-y": text.y,
      "--amount": Math.max(0, amountSize.value),
      "--dock": dock.value,
    };
    for (const [name, value] of Object.entries(values)) marker.style.setProperty(name, value.toFixed(3));
    join();
  }

  /** A line holds pin and amount together as long as they are near each other. */
  function join() {
    const from = pinAt(pinTurn.value, lift.value);
    const to = amountAt(amountTurn.value, half.value, lift.value);
    const apart = Math.abs(pinTurn.value - amountTurn.value);
    const values = {
      x1: (100 + 2 * from.x).toFixed(1),
      y1: (100 + 2 * from.y).toFixed(1),
      x2: (100 + 2 * to.x).toFixed(1),
      y2: (100 + 2 * to.y).toFixed(1),
      opacity: (clamp(amountSize.value) * clamp(1 - dock.value) * clamp(1 - apart / 34)).toFixed(3),
    };
    for (const [name, value] of Object.entries(values)) stem.setAttribute(name, value);
  }

  const loop = createLoop((dt) => {
    clock += dt;
    while (plan.length && plan[0][0] <= clock) plan.shift()?.[1]();

    const glides = [share, pair, full, grow.web, grow.marketplace, light];
    for (const glide of glides) glide.step(dt);

    const arc = arcsNow()[active];
    const rest = pinAngle(arc);
    // Both follow one and the same number, so they always go the same way round.
    const goal = nearest(pinTurn.value, pinShown ? rest : 3.6 * arc.start);
    const stressOf = (channel: Channel) => (looked && mix.full ? (channel === active ? 1 : -1) : 0);
    const springs: [state: Spring, goal: number, stiffness: number, ratio: number, near: number][] = [
      [stress.web, stressOf("web"), 250, 0.52, 0.004],
      [stress.marketplace, stressOf("marketplace"), 250, 0.52, 0.004],
      [pinTurn, goal, 150, 0.74, 0.05],
      [amountTurn, amountShown ? goal : goal - 24, 88, 0.76, 0.05],
      [pinSize, pinShown ? mix.full : 0, 240, 0.48, 0.004],
      [amountSize, amountShown ? mix.full : 0, 210, 0.58, 0.004],
      [lift, looked ? 1 : 0, 220, 0.6, 0.004],
      [dock, docked ? 1 : 0, 120, 0.92, 0.003],
      [half, wide, 200, 1, 0.03],
    ];
    let busy = plan.length > 0 || glides.some(({ resting }) => !resting);
    for (const [state, target, stiffness, ratio, near] of springs) {
      stepSpring(state, target, stiffness, ratio, dt);
      if (!isSettled(state, target, near)) busy = true;
    }
    render();
    return busy;
  });

  /** Reads what the styles and the text decide. Only after a change. */
  function measure() {
    docked = getComputedStyle(place).getPropertyValue("--dock").trim() === "1";
    const ring = place.offsetWidth;
    if (ring) wide = (50 * amount.offsetWidth) / ring;
  }

  /** A short light runs through the arc from its beginning to its end. */
  function sweep() {
    lit = active;
    light.set(0);
    light.go(1, 0.5 + arcsNow()[lit].length / 180);
  }

  /** Everything at its goal at once. */
  function settle() {
    plan = [];
    pinShown = amountShown = true;
    share.set(mix.share);
    pair.set(mix.pair);
    full.set(mix.full);
    grow.web.set(1);
    grow.marketplace.set(1);
    light.set(1);
    measure();
    const angle = pinAngle(arcsOf(mix)[active]);
    Object.assign(pinTurn, spring(angle));
    Object.assign(amountTurn, spring(angle));
    Object.assign(pinSize, spring(mix.full));
    Object.assign(amountSize, spring(mix.full));
    Object.assign(dock, spring(docked ? 1 : 0));
    Object.assign(half, spring(wide));
    for (const state of [stress.web, stress.marketplace, lift]) Object.assign(state, spring());
  }

  /** Takes back every style, so the markup of React shows. */
  function clear() {
    for (const piece of [lines.web, lines.marketplace, track, glint, marker]) piece.removeAttribute("style");
    for (const piece of [lines.web, lines.marketplace, glint]) piece.removeAttribute("transform");
    stem.setAttribute("opacity", "0");
  }

  function still() {
    begun = true;
    loop.stop();
    settle();
    clear();
    join();
    chart.dataset.ring = "still";
  }

  /** The first arc grows out of its start, the second follows, then the pin
      sets off and at last the amount opens next to it. */
  function play() {
    begun = true;
    settle();
    // Not before the card around it, which comes in with a delay of its own.
    const wait = untilEntrance(chart.parentElement);
    chart.style.setProperty("--enter-delay", `${Math.round(1000 * wait)}ms`);
    chart.dataset.ring = "playing";
    if (!mix.full) return;
    const [first, second]: Channel[] = mix.share ? ["web", "marketplace"] : ["marketplace", "web"];
    const arcs = arcsOf(mix);
    const start = (channel: Channel) => () => {
      // It leaves at some speed and takes its time to arrive.
      grow[channel].speed = 1.5;
      grow[channel].go(1, 0.55 + arcs[channel].length / 200);
    };
    grow.web.set(0);
    grow.marketplace.set(0);
    pinShown = amountShown = false;
    Object.assign(pinSize, spring());
    Object.assign(amountSize, spring());
    Object.assign(pinTurn, spring(3.6 * arcs[active].start));
    Object.assign(amountTurn, spring(pinAngle(arcs[active]) - 24));
    clock = -wait;
    plan = [
      [starts.first, start(first)],
      [starts.second, start(second)],
      [starts.pin, () => { pinShown = true; }],
      [starts.amount, () => { amountShown = true; }],
    ];
    render();
    loop.start();
  }

  function change() {
    const next = mixOf(amounts(), mix.share);
    const before = { active, looked };
    active = chart.dataset.active as Channel;
    looked = chart.dataset.look === "true";
    if (!begun || motion.matches) {
      mix = next;
      if (begun) still();
      return;
    }
    if (full.value < 0.01) {
      // Nothing is on the ring, so nothing has to come from somewhere.
      share.set(next.share);
      pair.set(next.pair);
      const angle = pinAngle(arcsOf(next)[active]);
      pinTurn.value = amountTurn.value = angle;
    } else {
      if (next.share !== mix.share) share.go(next.share, 0.8);
      if (next.pair !== mix.pair) pair.go(next.pair, 0.7);
    }
    if (next.full !== mix.full) full.go(next.full, 0.7);
    mix = next;
    measure();
    if (looked && mix.full && (!before.looked || before.active !== active)) sweep();
    loop.start();
  }

  // Someone who already sees the finished ring does not have it taken away.
  const seen = getComputedStyle(lines.web.parentElement ?? lines.web).opacity !== "0";
  const leaveScreen = watchVisits(chart, 0.35, (here) => {
    if (begun) return;
    if (motion.matches || (here && seen && !chart.dataset.ring)) still();
    else if (here) play();
    else chart.dataset.ring = "waiting";
  });

  const changes = new MutationObserver(change);
  changes.observe(chart, {
    attributes: true,
    attributeFilter: ["data-web", "data-marketplace", "data-active", "data-look", "data-wide"],
  });
  const sizes =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => {
          const last = docked;
          measure();
          if (begun && last !== docked && !motion.matches) loop.start();
        });
  sizes?.observe(chart);
  const unsubscribe = onSignal("summary", (on) => {
    if (!on || !begun || !mix.full || motion.matches) return;
    sweep();
    loop.start();
  });
  function changeMotion() {
    if (motion.matches) still();
  }
  motion.addEventListener("change", changeMotion);

  return () => {
    loop.stop();
    leaveScreen();
    changes.disconnect();
    sizes?.disconnect();
    unsubscribe();
    motion.removeEventListener("change", changeMotion);
    clear();
    chart.style.removeProperty("--enter-delay");
    delete chart.dataset.ring;
  };
}
