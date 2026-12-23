"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchCta } from "./ctaMotion";

/** Thin client shell of the last section, see ctaMotion.ts. */
export function CTAScene(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={watchCta} />;
}
