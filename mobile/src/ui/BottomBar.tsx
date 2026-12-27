import { CameraIcon, ChatIcon } from "@/components/marketing/icons";
import { GridIcon, InboxIcon } from "@/components/panel/icons";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import { isTab, tabs, useNav } from "~/nav";
import { useShop } from "~/shop";
import type { Icon } from "./kit";
import { MenuIcon } from "./icons";

const places: Record<(typeof tabs)[number], { label: string; icon: Icon }> = {
  home: { label: "Genel bakış", icon: GridIcon },
  queue: { label: "Onay kuyruğu", icon: InboxIcon },
  listings: { label: "İlanlar", icon: CameraIcon },
  questions: { label: "Sorular", icon: ChatIcon },
  menu: { label: "Menü", icon: MenuIcon },
};

/** The web view gets lower while the keyboard is open. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    let tallest = window.innerHeight;
    const measure = () => {
      tallest = Math.max(tallest, window.innerHeight);
      const open = window.innerHeight < tallest - 150;
      document.documentElement.toggleAttribute("data-typing", open);
      setTyping(open);
      if (open) document.activeElement?.scrollIntoView({ block: "center" });
    };
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      document.documentElement.removeAttribute("data-typing");
    };
  }, []);
  return typing;
}

export function BottomBar() {
  const typing = useTyping();
  const { route, go } = useNav();
  const { state } = useShop();
  const waiting = state.drafts.some(({ decision }) => decision === "pending");
  const current = isTab(route.name) ? route.name : route.name === "listing" ? "listings" : route.name === "orders" ? "home" : "menu";
  if (typing) return null;
  return (
    <nav aria-label="Ana menü" className="fixed inset-x-5 bottom-[calc(var(--bottom)+20px)] z-header flex h-17 items-center justify-around rounded-full bg-dark px-3 text-white">
      {tabs.map((tab) => {
        const { label, icon: Shown } = places[tab];
        const here = tab === current;
        return (
          <button
            key={tab}
            type="button"
            aria-label={label}
            aria-current={here ? "page" : undefined}
            onClick={() => go({ name: tab })}
            className={cx("press relative grid size-12 place-items-center rounded-full", here && "bg-accent text-ink")}
          >
            <Shown className="size-5" />
            {tab === "queue" && waiting && !here && route.name !== "home" && <span className="absolute top-2.5 right-2 size-1.5 rounded-full bg-warning" />}
          </button>
        );
      })}
    </nav>
  );
}
