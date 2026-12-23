import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Kayıt ol — Vendora",
  description: "Mağazan için Vendora hesabı oluştur.",
};

export default function SignupPage() {
  return (
    <AuthPage name="signup">
      <SignupForm />
    </AuthPage>
  );
}
