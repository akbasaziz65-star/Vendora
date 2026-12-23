export type NavigationItem = { label: string; href: string };

export const servicesItem: NavigationItem = {
  label: "Hizmetler",
  href: "/hizmetler",
};

export const mainNavigation: readonly NavigationItem[] = [
  servicesItem,
  { label: "Nasıl çalışır", href: "/nasil-calisir" },
  { label: "Fiyatlar", href: "/fiyatlar" },
];

export const loginItem: NavigationItem = { label: "Giriş yap", href: "/giris" };

export const signupItem: NavigationItem = {
  label: "Ücretsiz başla",
  href: "/kayit",
};

/** The two account pages, as their switch names them. */
export const authNavigation: readonly NavigationItem[] = [
  loginItem,
  { label: "Kayıt ol", href: signupItem.href },
];

/**
 * Items without `href` are shown as plain text. Add the real address when the
 * content exists; the footer turns the item into a link by itself.
 */
export const footerNavigation: readonly { label: string; href?: string }[] = [
  { label: "Gizlilik" },
  { label: "Kullanım koşulları" },
  { label: "KVKK" },
  { label: "İletişim" },
];

/** Same rule, for the foot of the account pages. */
export const authFooterNavigation: typeof footerNavigation = [
  { label: "Gizlilik" },
  { label: "Yardım" },
];
