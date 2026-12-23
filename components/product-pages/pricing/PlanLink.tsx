"use client";

import type { PointerEvent } from "react";
import { ArrowRightIcon } from "@/components/marketing/icons";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink, type ButtonVariant } from "@/components/ui/Button";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Pricing.module.css";

/** Sample the entry point once. Resizing keeps the same relative origin. */
function setOrigin(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch" || prefersReducedMotion()) return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  link.style.setProperty("--x", `${100 * (event.clientX - rect.left) / rect.width}%`);
  link.style.setProperty("--y", `${100 * (event.clientY - rect.top) / rect.height}%`);
}

/** The fill is clipped separately so it never cuts off the focus ring. */
export function PlanLink({
  label = signupItem.label,
  variant,
  fullWidth = false,
}: {
  label?: string;
  variant: ButtonVariant;
  fullWidth?: boolean;
}) {
  return (
    <ButtonLink
      href={signupItem.href}
      variant={variant}
      fullWidth={fullWidth}
      className={styles.action}
      data-tone={variant}
      onPointerEnter={setOrigin}
    >
      <span aria-hidden="true" className={styles.fill} />
      <span className={styles.caption}>
        {label}
        <ArrowRightIcon className={styles.arrow} />
      </span>
    </ButtonLink>
  );
}
