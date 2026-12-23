import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Kayıt ol — Vendora",
  description: "Mağazan için Vendora hesabı oluştur.",
};

export default function SignupPage() {
  return (
    <>
      <AuthHeading
        title="Vendora’ya"
        emphasis="hoş geldin."
        description="Mağazan için hesabını oluştur."
      />
      <SignupForm />
    </>
  );
}
