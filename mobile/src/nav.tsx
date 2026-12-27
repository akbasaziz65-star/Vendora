import { App as Device } from "@capacitor/app";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type Route =
  | { name: "home" }
  | { name: "queue"; draft?: string }
  | { name: "listings" }
  | { name: "listing"; id: string }
  | { name: "questions" }
  | { name: "menu" }
  | { name: "orders" }
  | { name: "alerts" }
  | { name: "summary" }
  | { name: "assistant" }
  | { name: "stores" }
  | { name: "plan" }
  | { name: "settings" };

/** The five places of the bottom bar. */
export const tabs = ["home", "queue", "listings", "questions", "menu"] as const;
export const isTab = (name: Route["name"]) => tabs.some((tab) => tab === name);

type Nav = {
  route: Route;
  go: (route: Route) => void;
  back: () => void;
  /**
   * What the back key closes first, such as an open sheet or unsaved text.
   * Returns the way to take it back.
   */
  holdBack: (close: () => void) => () => void;
};
const NavContext = createContext<Nav | null>(null);

export function useNav() {
  const nav = useContext(NavContext);
  if (!nav) throw new Error("useNav needs <NavProvider>.");
  return nav;
}

/** Closes something with the back key of the phone while `open` is true. */
export function useBackKey(open: boolean, close: () => void) {
  const { holdBack } = useNav();
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => (open ? holdBack(() => latest.current()) : undefined), [open, holdBack]);
}

/** `?ekran=queue` opens a screen directly while developing. */
function firstRoute(): Route {
  const name = import.meta.env.DEV ? new URLSearchParams(location.search).get("ekran") : null;
  return name ? ({ name, id: "p1" } as Route) : { name: "home" };
}

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<readonly Route[]>(() => [firstRoute()]);
  const held = useRef<(() => void)[]>([]);

  const nav = useMemo(() => {
    const back = () => {
      const close = held.current.at(-1);
      if (close) close();
      else setStack((now) => (now.length > 1 ? now.slice(0, -1) : now[0].name === "home" ? now : [{ name: "home" }]));
    };
    return {
      back,
      // A tab starts its own way, so the back key leads home and not through every tab.
      go: (route: Route) =>
        setStack((now) =>
          route.name === "home" ? [route] : isTab(route.name) ? [{ name: "home" }, route] : [...now, route],
        ),
      holdBack: (close: () => void) => {
        held.current.push(close);
        return () => {
          held.current = held.current.filter((other) => other !== close);
        };
      },
    };
  }, []);

  const route = stack[stack.length - 1];
  const atHome = useRef(true);
  useEffect(() => {
    atHome.current = stack.length === 1 && route.name === "home";
  });
  useEffect(() => {
    const handle = Device.addListener("backButton", () => {
      if (atHome.current && !held.current.length) void Device.exitApp();
      else nav.back();
    });
    return () => void handle.then((listener) => listener.remove());
  }, [nav]);

  return <NavContext value={useMemo(() => ({ ...nav, route }), [nav, route])}>{children}</NavContext>;
}
