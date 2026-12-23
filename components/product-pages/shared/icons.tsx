import type { ComponentPropsWithRef } from "react";
import type { IconProps } from "@/components/marketing/icons";

/**
 * Icons that only the product pages use. Same family as
 * components/marketing/icons.tsx: 24 unit grid, 2 unit round strokes.
 */
function Icon(props: ComponentPropsWithRef<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M13 2 5 14h6l-1 8 9-13h-6z" />
    </Icon>
  );
}

export function StoreIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 9.5h18V20H3zM3 9.5 5.5 4h13L21 9.5M9.5 13.5h5" />
    </Icon>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z" />
    </Icon>
  );
}

/** Two parts, so the shackle can close on its own. */
export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 11h14v10H5z" />
      <path data-shackle="" d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 20v-4.5L15.5 4 20 8.5 8.5 20zM13 6.5l4.5 4.5" />
    </Icon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path pathLength={1} d="m12 3 8 3v6c0 5-3.6 8-8 9.5C7.6 20 4 17 4 12V6z" />
    </Icon>
  );
}

export function CrossIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7 7 10 10M17 7 7 17" />
    </Icon>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m15 6-6 6 6 6" />
    </Icon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 6 6 6-6 6" />
    </Icon>
  );
}
