import Link from "next/link";
import { BarsIcon, CameraIcon, ChatIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import { InboxIcon } from "./icons";
import { panelRoutes } from "./navigation";

const shortcuts = [
  { label: "Fotoğraf yükle", href: panelRoutes.listings, icon: CameraIcon, main: true },
  { label: "Onay kuyruğu", href: panelRoutes.queue, icon: InboxIcon },
  { label: "Sorular", href: panelRoutes.questions, icon: ChatIcon },
  { label: "Haftalık özet", href: panelRoutes.summary, icon: BarsIcon },
];

export function Shortcuts() {
  return (
    <ul className="stagger mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {shortcuts.map(({ label, href, icon: Icon, main }) => (
        <li key={href} className="animate-fade-up">
          <Link
            href={href}
            className={cx(
              "group/shortcut raise press flex h-full min-h-16 items-center gap-3 rounded-lg p-3 text-sm leading-snug font-medium",
              main ? "bg-accent" : "bg-card",
            )}
          >
            <span
              className={cx(
                "grid size-10 shrink-0 place-items-center rounded-full transition-motion motion-safe:group-hover/shortcut:scale-110",
                main ? "bg-card" : "bg-dark text-white",
              )}
            >
              <Icon className="size-4.5 transition-motion motion-safe:group-hover/shortcut:-rotate-8" />
            </span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
