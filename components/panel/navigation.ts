import type { ReactNode } from "react";
import { BarsIcon, CameraIcon, ChatIcon, LinkIcon, type IconProps } from "@/components/marketing/icons";
import { BellIcon, GaugeIcon, GridIcon, InboxIcon, SlidersIcon, StarOutlineIcon } from "./icons";

/** Addresses of the panel. Write them here and nowhere else. */
export const panelRoutes = {
  overview: "/panel",
  queue: "/panel/onay-kuyrugu",
  listings: "/panel/ilanlar",
  questions: "/panel/sorular",
  alerts: "/panel/uyarilar",
  summary: "/panel/haftalik-ozet",
  assistant: "/panel/vendora-ai",
  stores: "/panel/magazalar",
  plan: "/panel/paket",
  settings: "/panel/ayarlar",
  orders: "/panel/siparisler",
} as const;

export type Counter = "queue" | "alerts";

export type PanelItem = {
  label: string;
  href: string;
  icon: (props: IconProps) => ReactNode;
  /** Number next to the label, with what it counts for screen readers. */
  counter?: Counter;
  /** First row of the group at the lower end. */
  lower?: boolean;
};

export const panelNavigation: readonly PanelItem[] = [
  { label: "Genel bakış", href: panelRoutes.overview, icon: GridIcon },
  { label: "Onay kuyruğu", href: panelRoutes.queue, icon: InboxIcon, counter: "queue" },
  { label: "İlanlar", href: panelRoutes.listings, icon: CameraIcon },
  { label: "Müşteri soruları", href: panelRoutes.questions, icon: ChatIcon },
  { label: "Uyarılar", href: panelRoutes.alerts, icon: BellIcon, counter: "alerts" },
  { label: "Haftalık özet", href: panelRoutes.summary, icon: BarsIcon },
  { label: "Vendora AI", href: panelRoutes.assistant, icon: StarOutlineIcon },
  { label: "Bağlı mağazalar", href: panelRoutes.stores, icon: LinkIcon, lower: true },
  { label: "Paket ve kullanım", href: panelRoutes.plan, icon: GaugeIcon },
  { label: "Ayarlar", href: panelRoutes.settings, icon: SlidersIcon },
];
