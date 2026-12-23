"use client";

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithRef, KeyboardEvent } from "react";
import { cx } from "@/lib/cx";
import { SlidingIndicator, slideIndicator } from "./SlidingIndicator";

type TabsContextValue = {
  value: string;
  select: (value: string) => void;
  tabId: (value: string) => string;
  panelId: (value: string) => string;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tab components must be inside <Tabs>.");
  return context;
}

export type TabsProps = Omit<ComponentPropsWithRef<"div">, "defaultValue"> &
  (
    | {
        value: string;
        onValueChange: (value: string) => void;
        defaultValue?: never;
      }
    | {
        defaultValue: string;
        onValueChange?: (value: string) => void;
        value?: never;
      }
  );

/** Switches panels on the same page. For page navigation use links. */
export function Tabs({
  value: controlled,
  defaultValue,
  onValueChange,
  ...props
}: TabsProps) {
  const baseId = useId();
  const [internal, setInternal] = useState(defaultValue ?? "");
  const value = controlled ?? internal;

  const context: TabsContextValue = {
    value,
    select(next) {
      if (next === value) return;
      if (controlled === undefined) setInternal(next);
      onValueChange?.(next);
    },
    // Encoded because aria-controls splits ids on spaces.
    tabId: (tab) => `${baseId}-tab-${encodeURIComponent(tab)}`,
    panelId: (tab) => `${baseId}-panel-${encodeURIComponent(tab)}`,
  };

  return (
    <TabsContext value={context}>
      <div {...props} />
    </TabsContext>
  );
}

export type TabListProps = ComponentPropsWithRef<"div"> & {
  /** Names the group for screen readers. */
  "aria-label": string;
  /** Fills the available width with equal tabs. */
  fullWidth?: boolean;
};

export function TabList({
  fullWidth,
  className,
  onKeyDown,
  ...props
}: TabListProps) {
  const { value, tabId, panelId } = useTabs();
  const previous = useRef(value);

  // Runs before paint, only when the selection changes.
  useLayoutEffect(() => {
    const last = previous.current;
    if (last === value) return;
    previous.current = value;

    const from = document.getElementById(tabId(last));
    const to = document.getElementById(tabId(value));
    if (!from || !to) return;
    slideIndicator(from, to);

    // The old panel is inert now. Do not let focus fall back to the page.
    const oldPanel = document.getElementById(panelId(last));
    if (oldPanel?.contains(document.activeElement)) to.focus();
  });

  return (
    <div
      {...props}
      role="tablist"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) moveFocus(event);
      }}
      className={cx(
        // 28px equals a full pill on one row and stays calm when tabs wrap.
        "isolate flex max-w-full flex-wrap rounded-xl bg-track p-1",
        fullWidth ? "w-full *:basis-0" : "w-fit",
        className,
      )}
    />
  );
}

export type TabProps = Omit<ComponentPropsWithRef<"button">, "value"> & {
  value: string;
};

export function Tab({
  value,
  className,
  children,
  onClick,
  ...props
}: TabProps) {
  const tabs = useTabs();
  const selected = tabs.value === value;

  return (
    <button
      {...props}
      type="button"
      role="tab"
      id={tabs.tabId(value)}
      aria-selected={selected}
      aria-controls={tabs.panelId(value)}
      tabIndex={selected ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) tabs.select(value);
      }}
      className={cx(
        "group/tab relative min-h-11 min-w-fit grow rounded-lg px-5 py-2 text-center text-sm leading-snug font-medium text-body enabled:hover:text-ink disabled:opacity-50 aria-selected:text-ink forced-colors:aria-selected:underline",
        className,
      )}
    >
      <SlidingIndicator className="text-card [filter:drop-shadow(var(--shadow-tab))] group-aria-selected/tab:visible" />
      {children}
    </button>
  );
}

/** Stacks the panels in one cell: they crossfade and the height never jumps. */
export function TabPanels({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div {...props} className={cx("grid grid-cols-1 items-start", className)} />
  );
}

export type TabPanelProps = ComponentPropsWithRef<"div"> & { value: string };

export function TabPanel({ value, className, ...props }: TabPanelProps) {
  const tabs = useTabs();
  const active = tabs.value === value;

  return (
    <div
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={tabs.panelId(value)}
      aria-labelledby={tabs.tabId(value)}
      // Out of the tab order, the accessibility tree and hit testing.
      inert={!active}
      className={cx(
        "col-start-1 row-start-1 min-w-0 rounded-md transition-motion",
        // The new panel waits until the old one has mostly gone.
        active ? "delay-100" : "opacity-0",
        className,
      )}
    />
  );
}

/** Arrow keys, Home and End. Selection follows focus. */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const tabs = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]:enabled',
    ),
  ];
  const index = tabs.findIndex((tab) => tab === document.activeElement);
  if (index === -1) return;

  let next: number;
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
  else if (event.key === "ArrowLeft")
    next = (index - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else return;

  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}
