"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchClosing } from "./closingScene";

/** Thin client shell of the last section, see closingScene.ts. */
export function ClosingMotion(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={watchClosing} />;
}
