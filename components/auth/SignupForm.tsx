"use client";

import type { SubmitEvent } from "react";
import { loginItem } from "@/components/site/navigation";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { auth } from "@/lib/auth";
import {
  checked,
  filled,
  newPassword,
  validEmail,
} from "@/lib/authValidation";
import { AuthSwitch } from "./AuthNavigation";
import { AuthNotice } from "./AuthNotice";
import { AuthSubmit } from "./AuthSubmit";
import { inputOf, useAuthForm } from "./useAuthForm";

const rules = {
  fullName: filled("Adını ve soyadını yaz."),
  storeName: filled("Mağaza adını yaz."),
  email: validEmail,
  password: newPassword,
  consent: checked("Devam etmek için bu kutuyu işaretle."),
};

export function SignupForm() {
  const form = useAuthForm(rules);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    if (!form.check(element)) return;

    void form.send(element, "signUp", () =>
      auth.signUp({
        fullName: inputOf(element, "fullName").value.trim(),
        storeName: inputOf(element, "storeName").value.trim(),
        email: inputOf(element, "email").value,
        password: inputOf(element, "password").value, // exactly as typed
      }),
      "E-postanı kontrol et. Hesabını açmak için gönderilen bağlantıya tıkla. Bu adresle zaten bir hesabın varsa giriş yap.",
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      {...form.fieldEvents}
      className="mt-6"
    >
      <Input
        id="fullName"
        label="Ad soyad"
        placeholder="Adın ve soyadın"
        autoComplete="name"
        autoCapitalize="words"
        aria-required
        error={form.errors.fullName}
        className="animate-fade-up [--enter-delay:150ms]"
      />
      <Input
        id="storeName"
        label="Mağaza adı"
        placeholder="Mağazanın adı"
        autoComplete="organization"
        aria-required
        error={form.errors.storeName}
        className="mt-5 animate-fade-up [--enter-delay:190ms]"
      />
      <Input
        id="email"
        type="email"
        label="E-posta"
        placeholder="ornek@magazan.com"
        autoComplete="email"
        inputMode="email"
        aria-required
        error={form.errors.email}
        className="mt-5 animate-fade-up [--enter-delay:230ms]"
      />
      <PasswordInput
        id="password"
        label="Şifre"
        placeholder="Bir şifre belirle"
        autoComplete="new-password"
        aria-required
        helperText="En az 8 karakter kullan."
        error={form.errors.password}
        className="mt-5 animate-fade-up [--enter-delay:230ms]"
      />
      {/* No links and no recorded consent until the two texts exist. */}
      <Checkbox
        id="consent"
        required
        label="Kullanım koşullarını kabul ediyorum, KVKK aydınlatma metnini okudum."
        helperText="Bu metinler henüz hazır değil. Şimdi verdiğin onay kaydedilmez ve geçerli sayılmaz."
        error={form.errors.consent}
        className="mt-3 animate-fade-up [--enter-delay:230ms]"
      />

      <AuthNotice notice={form.notice} />
      <AuthSubmit
        label="Hesap oluştur"
        loading={form.pending === "signUp"}
        className="mt-5"
      />
      <AuthSwitch
        question="Zaten hesabın var mı?"
        href={loginItem.href}
        className="mt-4 animate-fade-up [--enter-delay:320ms]"
      />

      <p role="status" className="sr-only">
        {form.announcement}
      </p>
    </form>
  );
}
