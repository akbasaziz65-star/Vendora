"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchPointer } from "./pointer";
import { createPose } from "./pose";

/**
 * A box whose content may look towards the mouse: inside, `--look-x` and
 * `--look-y` run from -1 to 1 and swing back to 0. The box itself stays put and
 * does not claim to be a button.
 */
export function LookBox(props: ComponentPropsWithoutRef<"span">) {
  return <span {...props} ref={watchLook} />;
}

function watchLook(box: HTMLSpanElement | null): (() => void) | undefined {
  if (!box) return undefined;
  const pose = createPose(box, { "look-x": [150, 0.34], "look-y": [150, 0.34] });
  const unwatch = watchPointer(box, (x, y) => pose.to({ "look-x": x, "look-y": y }));
  return () => {
    unwatch();
    pose.destroy();
  };
}
