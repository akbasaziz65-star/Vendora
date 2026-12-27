import { prefersReducedMotion } from "@/lib/motion";
import { watchPointer } from "../overview/pointer";
import { createPose } from "../overview/pose";
import { watchVisits } from "../overview/visits";

/**
 * Ref callback for the drawing of an empty place. It plays once, when it is
 * seen: under the screen it waits on its first frame. After that it only
 * answers. Its layers lean towards the mouse, and each time the mouse comes to
 * the block, or a finger touches it, the drawing makes its small gesture once.
 */
export function watchEmptyScene(stage: HTMLDivElement | null): (() => void) | undefined {
  if (!stage) return undefined;
  const area = stage.parentElement ?? stage;
  const pose = createPose(stage, { "look-x": [130, 0.42], "look-y": [130, 0.42] });

  const unwatchVisits = watchVisits(stage, 0.4, (here) => {
    if (!here) {
      stage.dataset.waiting = "";
      return;
    }
    delete stage.dataset.waiting;
    // It has begun, so there is nothing left to wait for.
    queueMicrotask(() => unwatchVisits());
  });

  /** The gesture always runs to its end. Another one starts only after that. */
  async function greet() {
    if (!stage || "hello" in stage.dataset || prefersReducedMotion()) return;
    stage.dataset.hello = "";
    const gestures = stage.getAnimations({ subtree: true });
    await Promise.allSettled(gestures.map(({ finished }) => finished));
    delete stage.dataset.hello;
  }

  let inside = false;
  const unwatchPointer = watchPointer(area, (x, y, here) => {
    pose.to({ "look-x": x, "look-y": y });
    if (here && !inside) greet();
    inside = here;
  });
  const touch = (event: PointerEvent) => {
    if (event.pointerType === "touch") greet();
  };
  area.addEventListener("pointerdown", touch);

  return () => {
    unwatchVisits();
    unwatchPointer();
    area.removeEventListener("pointerdown", touch);
    pose.destroy();
    delete stage.dataset.waiting;
    delete stage.dataset.hello;
  };
}
