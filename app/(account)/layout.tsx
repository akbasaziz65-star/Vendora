import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountLogoLink } from "@/components/site/AccountLogoLink";

/** Pages of one person have nothing to offer in search results. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="m-frame flex min-h-[calc(100svh-2*var(--spacing-frame))] flex-col rounded-xl bg-ground px-gutter py-4 lg:px-12 lg:py-7">
      <header>
        <AccountLogoLink />
      </header>
      <main className="stagger mx-auto w-full max-w-102.5 pt-10 lg:pt-20 [&>*]:animate-fade-up [&>h1]:animate-rise">{children}</main>
    </div>
  );
}
