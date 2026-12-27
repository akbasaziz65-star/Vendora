import type { IconProps } from "@/components/marketing/icons";

/* Icons that only the phone uses. The others: components/marketing/icons.tsx
   and components/panel/icons.tsx, imported with `@/`. */
const drawn = (d: string) =>
  function PathIcon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d={d} />
      </svg>
    );
  };

export const MenuIcon = drawn("M4 6h16M4 12h16M4 18h16");
export const ChevronLeftIcon = drawn("m15 6-6 6 6 6");
export const DotsIcon = drawn("M12 5h.01M12 12h.01M12 19h.01");
export const EyeIcon = drawn("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z");
export const EyeOffIcon = drawn("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM4 20 20 4");
