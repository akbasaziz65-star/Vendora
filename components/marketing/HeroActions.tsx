"use client";

import type { PointerEvent } from "react";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLink } from "@/components/ui/SectionLink";
import { cx } from "@/lib/cx";
import { prefersReducedMotion } from "@/lib/motion";
import { WaveLayers } from "./WaveLayers";
import { ArrowDownIcon, ArrowRightIcon } from "./icons";
import styles from "./HeroActions.module.css";
import { closeWave, openWave, waveHandlers } from "./radialWave";

/** Lifts a little, drops, comes back and rests before the next round. */
const nod: Keyframe[] = [
  { transform: "none", easing: "ease-out" },
  { offset: 0.1, transform: "translateY(-2.5px)", easing: "cubic-bezier(.5,0,.3,1)" },
  { offset: 0.3, transform: "translateY(4.5px)", easing: "cubic-bezier(.4,0,.3,1)" },
  { offset: 0.46, transform: "translateY(-.8px)", easing: "ease-in-out" },
  { offset: 0.56, transform: "none" },
  { transform: "none" },
];

/** The flood and the arrow, with the center and radius of the icon disc. */
function stepsParts(link: HTMLElement) {
  const flood = link.querySelector<HTMLElement>("[data-flood]");
  const disc = link.querySelector<HTMLElement>("[data-disc]");
  const arrow = disc?.querySelector("svg");
  if (!flood || !disc || !arrow) return undefined;
  // Measured, because the label is centered on wide, stacked buttons.
  const box = link.getBoundingClientRect();
  const icon = disc.getBoundingClientRect();
  return {
    flood,
    arrow,
    radius: icon.width / 2,
    center: {
      x: icon.left - box.left + icon.width / 2,
      y: icon.top - box.top + icon.height / 2,
    },
  };
}

function enterSteps(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch") return;
  const parts = stepsParts(event.currentTarget);
  if (!parts) return;
  openWave(parts.flood, parts.center, { from: parts.radius });
  if (prefersReducedMotion()) return;
  for (const animation of parts.arrow.getAnimations()) animation.cancel();
  parts.arrow.animate(nod, { duration: 1900, delay: 160, iterations: Infinity });
}

function leaveSteps(event: PointerEvent<HTMLAnchorElement>) {
  const parts = stepsParts(event.currentTarget);
  if (!parts) return;
  closeWave(parts.flood, parts.center, { to: parts.radius });
  const { transform } = getComputedStyle(parts.arrow);
  for (const animation of parts.arrow.getAnimations()) animation.cancel();
  if (prefersReducedMotion()) return;
  parts.arrow.animate({ transform: [transform, "none"] }, { duration: 240, easing: "ease-out" });
}

export function HeroActions() {
  return (
    <div
      className={cx(
        styles.actions,
        "mx-auto mt-7 flex max-w-70 flex-col gap-3 min-[30rem]:max-w-none min-[30rem]:flex-row min-[30rem]:justify-center",
      )}
    >
      <ButtonLink
        href={signupItem.href}
        size="lg"
        {...waveHandlers}
        trailingIcon={<ArrowRightIcon />}
      >
        {signupItem.label}
        <WaveLayers sizer={signupItem.label} icon={<ArrowRightIcon />}>
          Hazır mısınız?
        </WaveLayers>
      </ButtonLink>
      <SectionLink
        href="#nasil-calisir"
        size="lg"
        variant="secondary"
        onPointerEnter={enterSteps}
        onPointerLeave={leaveSteps}
        className={cx(styles.steps, "min-[30rem]:pl-2")}
        leadingIcon={
          <>
            <span aria-hidden="true" data-flood="" className={styles.flood} />
            <span data-disc="" className={styles.arrow}>
              <ArrowDownIcon />
            </span>
          </>
        }
      >
        <span className={styles.label}>Nasıl çalışır</span>
      </SectionLink>
    </div>
  );
}
