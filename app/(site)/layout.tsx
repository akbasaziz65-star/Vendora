import type { ReactNode } from "react";
import { FooterMotion } from "@/components/marketing/FooterMotion";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

/**
 * Dark shell, light panel, header and footer of the marketing pages. They stay
 * where they are when the page changes, so the pill of the menu can slide to
 * the new link and the logo never blinks.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* First stop of the Tab key. Every page of this layout has the target. */}
      <a
        href="#icerik"
        className="fixed top-5 left-5 z-overlay flex min-h-11 -translate-y-24 items-center rounded-full bg-ink px-5 text-sm font-medium text-white focus:translate-y-0"
      >
        İçeriğe geç
      </a>
      <div className="m-frame rounded-xl bg-ground">
        <SiteHeader entrance />
        {children}
      </div>
      <FooterMotion>
        <SiteFooter />
      </FooterMotion>
    </>
  );
}
