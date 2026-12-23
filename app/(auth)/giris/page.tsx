import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Giriş yap — Vendora",
  description: "Vendora hesabına giriş yap.",
};

export default function LoginPage() {
  return (
    <AuthPage name="login">
      <LoginForm />
    </AuthPage>
  );
}
