import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Giriş yap — Vendora",
  description: "Vendora hesabına giriş yap.",
};

export default function LoginPage() {
  return (
    <>
      <AuthHeading
        title="Tekrar"
        emphasis="hoş geldin."
        description="Mağazanın yönetimine kaldığın yerden devam et."
      />
      <LoginForm />
    </>
  );
}
