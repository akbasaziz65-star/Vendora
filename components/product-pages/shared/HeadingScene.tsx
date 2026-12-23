"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchHeading } from "@/components/marketing/watchScene";

/** Thin client shell of a heading that plays when it comes into view. */
export function HeadingScene(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={watchHeading} />;
}
