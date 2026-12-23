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
