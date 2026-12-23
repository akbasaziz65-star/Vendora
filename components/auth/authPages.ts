import { loginItem, signupItem } from "@/components/site/navigation";

/** What only one of the two account pages says. Both headings end in the same
 *  words, so a change of page only has to change the first one. */
export const authPages = {
  login: {
    href: loginItem.href,
    word: "Tekrar",
    lead: "Mağazanın yönetimine kaldığın yerden devam et.",
  },
  signup: {
    href: signupItem.href,
    word: "Vendora’ya",
    lead: "Mağazan için hesabını oluştur.",
  },
};

export const sharedWords = "hoş geldin.";

export type AuthPageName = keyof typeof authPages;

/** From left to right in the switch. */
export const authPageNames: readonly AuthPageName[] = ["login", "signup"];

/** Place of a page on the way between the two: 0 or 1. */
export const sideOf = (page: AuthPageName) => authPageNames.indexOf(page);

/** The account page behind an absolute address, if it is one. */
export function pageAt(address: string) {
  const { origin, pathname } = new URL(address);
  if (origin !== window.location.origin) return undefined;
  return authPageNames.find((name) => authPages[name].href === pathname);
}
