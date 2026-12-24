import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NewPasswordForm } from "@/components/auth/NewPasswordForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Yeni şifre — Vendora" };

export default async function NewPasswordPage() {
  const supabase = await createClient();
  const { data } = (await supabase?.auth.getUser()) ?? {};
  if (!data?.user) redirect("/baglanti-gecersiz");

  return (
    <>
      <h1 className="headline text-auth">
        Yeni şifreni <em>belirle.</em>
      </h1>
      <p className="mt-3 text-sm text-body">
        Kaydedince diğer cihazlardaki oturumların kapanır.
      </p>
      <NewPasswordForm />
    </>
  );
}
