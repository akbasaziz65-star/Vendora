"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchEmptyScene } from "./sceneMotion";

/** Holds the drawing of an empty place and connects it to the pointer. */
export function SceneStage(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} aria-hidden="true" ref={watchEmptyScene} />;
}
