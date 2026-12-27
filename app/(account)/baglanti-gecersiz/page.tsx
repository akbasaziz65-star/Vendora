import type { Metadata } from "next";
import { EmptyScene } from "@/components/panel/empty/EmptyScene";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Bağlantı açılamadı — Vendora" };

export default function InvalidLinkPage() {
  return (
    <>
      <EmptyScene name="broken" className="mx-0! mb-6" />
      <h1 className="headline text-auth">
        Bağlantı <em>açılamadı.</em>
      </h1>
      <p className="mt-3 text-sm text-body">
        Süresi dolmuş, daha önce kullanılmış veya başka bir tarayıcıda açılmış
        olabilir. Hesabını yeni oluşturduysan giriş yapmayı dene. Şifreni
        yeniliyorsan giriş sayfasından yeni bir bağlantı iste.
      </p>
      <ButtonLink href="/giris" size="lg" fullWidth className="mt-6">
        Giriş sayfasına git
      </ButtonLink>
    </>
  );
}
