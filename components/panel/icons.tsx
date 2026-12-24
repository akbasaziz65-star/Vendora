import type { ComponentPropsWithRef } from "react";
import type { IconProps } from "@/components/marketing/icons";
import type { ProductKind } from "@/lib/panel/types";

/** Icons only the panel uses. Same family as components/marketing/icons.tsx. */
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

/** An icon that is nothing but one path. */
const drawn = (d: string) =>
  function PathIcon(props: IconProps) {
    return (
      <Icon {...props}>
        <path d={d} />
      </Icon>
    );
  };

export const GridIcon = drawn("M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z");
export const InboxIcon = drawn("M6 5h12l3 9v5H3v-5zM3 14h5l1.5 2.5h5L16 14h5");
export const BellIcon = drawn("M6 17V11a6 6 0 0 1 12 0v6l2 1.5H4zM10 21.5h4");
export const GaugeIcon = drawn("M3 18a9 9 0 0 1 18 0M12 17l4-5");
export const SlidersIcon = drawn("M3 6h12M19 6h2M17 3.5v5M3 12h5M12 12h9M10 9.5v5M3 18h12M19 18h2M17 15.5v5");
export const LogoutIcon = drawn("M14 4h6v16h-6M4 12h10M8 8l-4 4 4 4");
export const CollapseIcon = drawn("m11 7-5 5 5 5M18 7l-5 5 5 5");
export const ChevronDownIcon = drawn("m6 9 6 6 6-6");
export const ChevronRightIcon = drawn("m9 6 6 6-6 6");
export const TagIcon = drawn("M4 4h8l8 8-8 8-8-8zM8 8h.01");
export const BulbIcon = drawn("M9 17v-2.5a6 6 0 1 1 6 0V17zM10 21h4");
export const SendIcon = drawn("M20 4 4 11l6 3 3 6z");
export const DoubleCheckIcon = drawn("m2 13 4 4L15 7M12 16l1 1L22 7");
export const ArrowUpIcon = drawn("M12 19V5M6 11l6-6 6 6");
export const SearchIcon = drawn("M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16.5 16.5 21 21");

/** The four pointed star of the assistant. Always filled. */
export function StarIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />
    </svg>
  );
}
export const StarOutlineIcon = drawn("m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z");

export const productIcons: Record<ProductKind, (props: IconProps) => React.ReactNode> = {
  cup: drawn("M5 6h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 8h2a2.5 2.5 0 0 1 0 5h-2"),
  cloth: drawn("M4 4h16v16H4zM4 10h16M10 4v16"),
  soap: drawn("M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"),
  board: drawn("M3 8h13a4 4 0 0 1 0 8H3zM16 12h5"),
  candle: drawn("M6 11h5v9H6zM13 14h5v6h-5zM8.5 7.5V5M15.5 10.5V8"),
  plate: drawn("M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"),
  jar: drawn("M7 3h10v4H7zM6 7h12v14H6z"),
  basket: drawn("M3 10h18l-2.5 10h-13zM8 10l4-6 4 6"),
  other: drawn("m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"),
};
