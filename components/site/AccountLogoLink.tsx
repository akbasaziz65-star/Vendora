"use client";

import { useSyncExternalStore } from "react";
import { signedInCookie } from "@/lib/signedInCookie";
import { LogoLink, type LogoLinkProps } from "./Logo";

/** Another tab can open or close the account: look again on the way back. */
function subscribe(onChange: () => void) {
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const isSignedIn = () => document.cookie.split("; ").includes(`${signedInCookie}=1`);
const signedOut = () => false;

/**
 * Logo at the top of the pages outside the panel. With an open account it goes
 * to the panel, otherwise to the home page. The server knows nothing about the
 * account here, so the page always arrives with the link to the home page.
 */
export function AccountLogoLink(props: Omit<LogoLinkProps, "href">) {
  const signedIn = useSyncExternalStore(subscribe, isSignedIn, signedOut);
  if (!signedIn) return <LogoLink {...props} />;

  return (
    <LogoLink
      {...props}
      href="/panel"
      aria-label="Vendora panel ana ekranı"
      // Without a click there is no reason to ask for the session.
      prefetch={false}
    />
  );
}
