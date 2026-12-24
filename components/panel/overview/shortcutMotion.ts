import { boxIn, clamp, type Point } from "@/components/marketing/geometry";
import { closeWave, openWave } from "@/components/marketing/radialWave";
import { prefersReducedMotion } from "@/lib/motion";
import { createPose } from "./pose";
import { signal as tell, type Topic } from "./signals";

/** Ref callback for the list of shortcuts. */
export function watchShortcuts(list: HTMLElement | null): (() => void) | undefined {
  if (!list) return undefined;
  const stops = Array.from(list.querySelectorAll<HTMLElement>("[data-topic]"), watchShortcut);
  return () => stops.forEach((stop) => stop());
}

/**
 * The surface opens where the mouse comes in and drains where it leaves. The
 * icon is drawn a few px towards the mouse and acts out its job once, always to
 * the end. The keyboard gets the same, starting at the icon; touch only the
 * press. The card with the same subject is told, see signals.ts.
 */
function watchShortcut(link: HTMLElement) {
  const layer = link.querySelector<HTMLElement>("[data-wave]");
  const tile = link.querySelector<HTMLElement>("[data-tile]");
  if (!layer || !tile) return () => undefined;
  const wave = layer;
  const icon = tile;
  const topic = link.dataset.topic as Topic;
  const off = new AbortController();
  const { signal } = off;

  const pose = createPose(link, {
    "pull-x": [200, 0.36],
    "pull-y": [200, 0.36],
    near: [260, 0.4],
  });
  /** Upper left corner in page coordinates, read once per visit. */
  let corner: Point | undefined;
  let center: Point = { x: 0, y: 0 };
  let over = false;
  let focused = false;
  let open = false;

  function measure() {
    const { left, top } = link.getBoundingClientRect();
    corner = { x: left + window.scrollX, y: top + window.scrollY };
    const { left: x, top: y, width, height } = boxIn(link, icon);
    center = { x: x + width / 2, y: y + height / 2 };
  }

  /** Runs to its end even when the mouse has left, and never twice at a time. */
  function act() {
    if (prefersReducedMotion() || icon.dataset.act !== undefined) return;
    icon.dataset.act = "";
    const parts = icon.getAnimations({ subtree: true }).map(({ finished }) => finished);
    void Promise.allSettled(parts).then(() => {
      delete icon.dataset.act;
    });
  }

  function update(point: Point) {
    const next = over || focused;
    if (next === open) return;
    open = next;
    if (open) {
      openWave(wave, point);
      act();
      pose.to({ near: 1 });
    } else {
      closeWave(wave, point);
      pose.to({ near: 0 });
    }
    tell(topic, open);
  }

  const pointIn = ({ pageX, pageY }: PointerEvent): Point => ({
    x: pageX - (corner?.x ?? 0),
    y: pageY - (corner?.y ?? 0),
  });

  link.addEventListener(
    "pointerenter",
    (event) => {
      if (event.pointerType === "touch") return;
      measure();
      over = true;
      update(pointIn(event));
    },
    { signal },
  );
  link.addEventListener(
    "pointermove",
    (event) => {
      if (!over) return;
      const { x, y } = pointIn(event);
      pose.to({
        "pull-x": 4.5 * clamp((x - center.x) / 90, -1, 1),
        "pull-y": 3.5 * clamp((y - center.y) / 30, -1, 1),
      });
    },
    { signal },
  );
  link.addEventListener(
    "pointerleave",
    (event) => {
      if (!over) return;
      over = false;
      pose.to({ "pull-x": 0, "pull-y": 0 });
      update(pointIn(event));
    },
    { signal },
  );
  link.addEventListener(
    "focus",
    () => {
      if (!link.matches(":focus-visible")) return;
      measure();
      focused = true;
      update(center);
    },
    { signal },
  );
  link.addEventListener(
    "blur",
    () => {
      if (!focused) return;
      focused = false;
      update(center);
    },
    { signal },
  );

  return () => {
    off.abort();
    pose.destroy();
    if (open) tell(topic, false);
  };
}
