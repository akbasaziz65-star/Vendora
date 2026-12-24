import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { PanelFrame } from "@/components/panel/PanelFrame";
import { PanelProvider } from "@/components/panel/PanelState";
import { sidebarCookie } from "@/components/panel/sidebarCookie";
import { getShopState } from "@/lib/panel/queries";
import { getSeller } from "@/lib/panel/session";

/** Pages of one person have nothing to offer in search results. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await getSeller();
  const stored = await getShopState();
  const narrow = (await cookies()).get(sidebarCookie)?.value === "narrow";

  return (
    <PanelProvider stored={stored}>
      <a
        href="#icerik"
        className="fixed top-5 left-5 z-overlay flex min-h-11 -translate-y-24 items-center rounded-full bg-white px-5 text-sm font-medium text-ink focus:translate-y-0"
      >
        İçeriğe geç
      </a>
      <PanelFrame narrowAtStart={narrow}>{children}</PanelFrame>
    </PanelProvider>
  );
}
