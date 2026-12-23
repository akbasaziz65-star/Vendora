"use client";

import type { ComponentPropsWithoutRef } from "react";
import { watchSteps } from "./stepsStory";
import { watchHeading } from "./watchScene";

/* Thin client shells. What is inside comes from the server and never renders
   again: the motion only writes attributes and styles. */

export function HeadingStage(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={watchHeading} />;
}

export function StepsStage(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} ref={watchSteps} />;
}
