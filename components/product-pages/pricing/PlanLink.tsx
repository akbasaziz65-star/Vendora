"use client";

import type { FocusEvent } from "react";
import { ArrowRightIcon } from "@/components/marketing/icons";
import {
  closeWave,
  openWave,
  waveHandlers,
} from "@/components/marketing/radialWave";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink, type ButtonVariant } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import styles from "./Pricing.module.css";

/** Keyboard focus opens the same surface from the middle. */
function fromMiddle(event: FocusEvent<HTMLAnchorElement>, open: boolean) {
  const link = event.currentTarget;
  const middle = { x: link.offsetWidth / 2, y: link.offsetHeight / 2 };
  link.querySelectorAll<HTMLElement>("[data-wave]").forEach((layer, i) => {
    if (open) openWave(layer, middle, { delay: i * 55 });
    else closeWave(layer, middle, { delay: (1 - i) * 55 });
  });
}

/**
 * Button of a plan. A surface opens in a circle where the pointer comes in and
 * drains where it leaves. It carries its own copy of the label, so the text
 * changes its color exactly along the edge. Size and focus ring stay put.
 */
export function PlanLink({
  label = signupItem.label,
  variant,
  fullWidth = false,
}: {
  label?: string;
  variant: ButtonVariant;
  fullWidth?: boolean;
}) {
  const caption = (
    <span className={styles.caption}>
      {label}
      <ArrowRightIcon className={styles.arrow} />
    </span>
  );

  return (
    <ButtonLink
      href={signupItem.href}
      variant={variant}
      fullWidth={fullWidth}
      className={styles.action}
      data-tone={variant}
      {...waveHandlers}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) fromMiddle(event, true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.matches(":hover")) fromMiddle(event, false);
      }}
    >
      {caption}
      <span aria-hidden="true" data-wave="" className={cx(styles.wave, styles.edge)} />
      <span aria-hidden="true" data-wave="" className={cx(styles.wave, styles.flood)}>
        {caption}
      </span>
    </ButtonLink>
  );
}
