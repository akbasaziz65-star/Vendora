import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccountLayout from "@/app/(account)/layout";
import { readLink } from "./link";
import { ConfirmForm } from "./ConfirmForm";

export const metadata: Metadata = {
  title: "Devam et — Vendora",
  robots: { index: false, follow: false },
  // The address carries the link. No other page gets to see it.
  referrer: "strict-origin",
};

/** Render at the original address. Never copy the credentials to a second URL. */
export default async function ConfirmPage({ searchParams }: PageProps<"/auth/confirm">) {
  const params = await searchParams;
  const link = readLink((name) => params[name]);
  if (!link) redirect("/baglanti-gecersiz");
  return (
    <AccountLayout>
      <h1 className="headline text-auth">
        Son bir <em>adım.</em>
      </h1>
      <p className="mt-3 text-sm text-body">
        {link.reset
          ? "Yeni şifreni belirlemek için devam et."
          : "E-posta adresini doğrulayıp paneline girmek için devam et."}{" "}
        Bu e-postayı sen istemediysen sayfayı kapat.
      </p>
      <ConfirmForm fields={link.fields} />
    </AccountLayout>
  );
}
