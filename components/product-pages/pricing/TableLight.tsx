"use client";

import { boxIn } from "@/components/marketing/geometry";
import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
} from "@/lib/motion";
import styles from "./Pricing.module.css";

/**
 * Light on the row and the column under the mouse. Two bands glide from place
 * to place instead of every cell switching on its own, and where they cross is
 * the value someone looks at. The table does not need it: nothing is hidden,
 * and without a mouse there is no light. Place it after the table, in the
 * positioned box around it.
 */
export function TableLight() {
  return (
    <span aria-hidden="true" ref={connect} className={styles.light}>
      <span />
      <span />
      <span />
    </span>
  );
}

/** Ref callback: React runs the returned cleanup when the light is removed. */
function connect(light: HTMLSpanElement | null): (() => void) | undefined {
  const box = light?.parentElement;
  const table = box?.querySelector("table");
  return light && box && table ? createLight(light, box, table) : undefined;
}

type Place = { start: number; end: number };

/**
 * A band between two edges, in px. The edge in front runs ahead, so the band
 * stretches a little on its way. Coming out of the dark it opens lengthwise
 * from the pointer.
 */
function createBand() {
  const start = spring();
  const end = spring();
  const open = spring();
  const shine = spring();
  let goal: Place = { start: 0, end: 0 };
  let forward = true;
  let on = false;

  const band = {
    start,
    end,
    /** 0 is only the point `origin`, 1 is the full length. */
    open,
    shine,
    origin: 0,
    show(place: Place, origin: number) {
      if (shine.value < 0.05) {
        Object.assign(start, spring(place.start));
        Object.assign(end, spring(place.end));
        Object.assign(open, spring());
        band.origin = origin;
      }
      forward = place.start + place.end >= start.value + end.value;
      goal = place;
      on = true;
    },
    hide() {
      on = false;
    },
    /** Goes there at once. */
    jump() {
      Object.assign(start, spring(goal.start));
      Object.assign(end, spring(goal.end));
      Object.assign(open, spring(1));
      Object.assign(shine, spring(Number(on)));
    },
    /** False when nothing moves any more. */
    step(dt: number) {
      const [ahead, behind] = forward ? [end, start] : [start, end];
      stepSpring(ahead, forward ? goal.end : goal.start, 420, 0.8, dt);
      stepSpring(behind, forward ? goal.start : goal.end, 230, 0.88, dt);
      stepSpring(open, 1, 130, 1, dt);
      stepSpring(shine, Number(on), on ? 260 : 100, 1, dt);
      if (
        isSettled(start, goal.start, 0.1) &&
        isSettled(end, goal.end, 0.1) &&
        isSettled(open, 1, 0.002) &&
        isSettled(shine, Number(on), 0.004)
      ) {
        band.jump();
        return false;
      }
      return true;
    },
  };
  return band;
}

function createLight(
  light: HTMLElement,
  box: HTMLElement,
  table: HTMLTableElement,
) {
  const [rowLight, columnLight, mark] = Array.from(light.children) as HTMLElement[];
  const row = createBand();
  const column = createBand();
  let width = 0;
  let height = 0;
  /** Lower edge of the plan names. The mark lies on it. */
  let foot = 0;

  function show(
    layer: HTMLElement,
    [top, right, bottom, left]: [number, number, number, number],
    opacity: number,
  ) {
    layer.style.clipPath =
      `inset(${top.toFixed(1)}px ${(width - right).toFixed(1)}px ` +
      `${(height - bottom).toFixed(1)}px ${left.toFixed(1)}px)`;
    layer.style.opacity = opacity.toFixed(3);
  }

  function draw() {
    const { origin: x, open: across } = row;
    show(
      rowLight,
      [
        row.start.value,
        x + (width - x) * across.value,
        row.end.value,
        x * (1 - across.value),
      ],
      0.2 * row.shine.value,
    );

    const { origin: y, open: along } = column;
    show(
      columnLight,
      [
        y * (1 - along.value),
        column.end.value,
        y + (height - y) * along.value,
        column.start.value,
      ],
      0.17 * column.shine.value,
    );

    const side = (column.end.value - column.start.value) * 0.1;
    show(
      mark,
      [foot - 3, column.end.value - side, foot, column.start.value + side],
      column.shine.value,
    );
  }

  const loop = createLoop((dt) => {
    const moves = [row.step(dt), column.step(dt)];
    draw();
    return moves.includes(true);
  });

  function update() {
    if (prefersReducedMotion()) {
      row.jump();
      column.jump();
      draw();
    } else {
      loop.start();
    }
  }

  function over(event: PointerEvent) {
    if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
    const cell = event.target.closest<HTMLElement>("th, td");
    if (!cell) return;
    const line = cell.closest<HTMLElement>("tbody tr");
    const head = cell.dataset.plan
      ? table.querySelector<HTMLElement>(`thead [data-plan="${cell.dataset.plan}"]`)
      : null;

    const frame = box.getBoundingClientRect();
    width = box.offsetWidth;
    height = box.offsetHeight;
    if (line) {
      const place = boxIn(box, line);
      row.show(
        { start: place.top, end: place.top + place.height },
        event.clientX - frame.left,
      );
    } else {
      row.hide();
    }
    if (head) {
      const place = boxIn(box, head);
      foot = place.top + place.height;
      column.show(
        { start: place.left, end: place.left + place.width },
        event.clientY - frame.top,
      );
    } else {
      column.hide();
    }
    update();
  }

  function leave() {
    row.hide();
    column.hide();
    update();
  }

  table.addEventListener("pointerover", over);
  table.addEventListener("pointerleave", leave);
  return () => {
    loop.stop();
    table.removeEventListener("pointerover", over);
    table.removeEventListener("pointerleave", leave);
  };
}
