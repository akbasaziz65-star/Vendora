import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { instrumentSerif, poppins } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vendora",
};

export const viewport: Viewport = {
  themeColor: "#3A3A3C", // --color-shell
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    // data-scroll-behavior lets Next.js skip smooth scrolling on route changes.
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${instrumentSerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
