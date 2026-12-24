import { clamp } from "@/components/marketing/geometry";
import type { Channel } from "@/lib/panel/types";

/* Shape of the sales ring, shared by the markup and the motion. Along the ring
   everything is a percentage of its length, clockwise from twelve o'clock.
   Sizes are units of the 200 by 200 drawing. */

export const channels: readonly Channel[] = ["web", "marketplace"];
export const radius = 80;
export const weight = 26;
/** What the arc that is pointed at gains, and what the other one gives up. */
export const gain = 4.5;
export const loss = 4;

/** A round end sticks out by half the line. */
const cap = (100 * (weight / 2)) / (2 * Math.PI * radius);
/** Surface that stays visible between two round ends. */
const air = 1.4;

export type Arc = { start: number; length: number; weight: number };
/** What the ring shows, as numbers that can take any value in between. */
export type Mix = {
  /** Part of the web shop, 0 to 1. */
  share: number;
  /** 1 with sales in both channels, 0 with one or none. */
  pair: number;
  /** 1 with sales, 0 without. */
  full: number;
};

export function mixOf({ web, marketplace }: Record<Channel, number>, lastShare = 1): Mix {
  const total = web + marketplace;
  return {
    share: total ? web / total : lastShare,
    pair: web && marketplace ? 1 : 0,
    full: total ? 1 : 0,
  };
}

/**
 * Both arcs for any mix. The shares are exact in the length that is left
 * without the two gaps. One channel alone closes the ring. On the way there the
 * smaller arc gets thin first and the gap closes after it, so two round ends
 * never lie on top of each other.
 */
export function arcsOf({ share, pair }: Pick<Mix, "share" | "pair">): Record<Channel, Arc> {
  // From one channel straight to the other the ring passes through both.
  const two = Math.max(pair, clamp(Math.min(share, 1 - share) / 0.08));
  const small = clamp((two - 0.25) / 0.75);
  const gap = clamp(two / 0.25) * (cap + air / 2) * (1 + small);
  const free = 100 - 2 * gap;
  const web = share * free;
  return {
    web: { start: gap / 2, length: web, weight: weight * (share < 0.5 ? small : 1) },
    marketplace: { start: gap * 1.5 + web, length: free - web, weight: weight * (share < 0.5 ? 1 : small) },
  };
}

/** Too close to three or nine o'clock the amount has no room next to the pin. */
const side = 22;

/**
 * Where the pin stands on its arc, in degrees: a fifth of the way in, like in
 * the design, but clear of the two sides.
 */
export function pinAngle({ start, length }: Arc) {
  const at = 3.6 * (start + 0.22 * length);
  const [from, to] = [3.6 * start + 4, 3.6 * (start + length) - 4];
  for (const middle of [90, 270]) {
    const off = at - middle;
    if (Math.abs(off) >= side) continue;
    const near = middle + (off < 0 ? -side : side);
    const far = middle - (off < 0 ? -side : side);
    const free = [near, far].find((angle) => angle >= from && angle <= to);
    if (free !== undefined) return free;
  }
  return at;
}

const turned = (angle: number) => {
  const turn = (angle * Math.PI) / 180;
  return { x: Math.sin(turn), y: -Math.cos(turn) };
};

/* The two below are percentages of the width of the ring, from its center.
   `lift` is 1 while the arc is in the light: they step out with it. */
const step = 0.9;

export function pinAt(angle: number, lift = 0) {
  const { x, y } = turned(angle);
  const reach = radius / 2 + step * lift;
  return { x: x * reach, y: y * reach };
}

/** Half of the amount: 24.5px of 208px high, and as wide as it usually gets. */
const halfTall = 5.9;
export const halfWide = 15.9;
/** From the middle of the pin to the edge of the amount. */
const apart = 4.2;

/** Middle of the amount: straight out from the pin, always the same way off. */
export function amountAt(angle: number, half = halfWide, lift = 0) {
  const { x, y } = turned(angle);
  const edge = Math.min(half / Math.max(0.01, Math.abs(x)), halfTall / Math.max(0.01, Math.abs(y)));
  const reach = radius / 2 + step * lift + apart + edge;
  return { x: x * reach, y: y * reach };
}

/** Degrees nearest to `from` that point the same way as `to`: never a detour. */
export const nearest = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;

/** Place of a point on the ring, seen from its center. */
export const placeOf = (x: number, y: number) => (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1 * 100;

/**
 * Channel under a place on the ring. The border lies in the middle of a gap,
 * and the channel that has the light keeps it for a little longer, so a mouse
 * on the border does not make the ring flicker.
 */
export function channelAt(
  place: number,
  { web, marketplace }: Record<Channel, Arc>,
  current: Channel | undefined,
): Channel {
  if (!marketplace.length) return "web";
  if (!web.length) return "marketplace";
  const border = (web.start + web.length + marketplace.start) / 2;
  const hold = 1.2;
  const widen = current === "web" ? hold : current === "marketplace" ? -hold : 0;
  const inWeb = place < border + widen && place > -widen;
  const wrapped = widen > 0 && place > 100 - widen;
  return inWeb || wrapped ? "web" : "marketplace";
}
