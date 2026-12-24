"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchShortcuts } from "./shortcutMotion";

/** The list around the shortcuts. They stay on the server, only their motion is here. */
export function ShortcutStage(props: ComponentPropsWithoutRef<"ul">) {
  return <ul {...props} ref={watchShortcuts} />;
}
