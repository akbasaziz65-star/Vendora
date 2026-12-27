"use client";

import { useState } from "react";
import type { KeyboardEvent, MouseEvent, SubmitEvent } from "react";
import { signupItem } from "@/components/site/navigation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { auth } from "@/lib/auth";
import { anyPassword, oneTimeCode, validEmail } from "@/lib/authValidation";
import { AuthSwitch } from "./AuthNavigation";
import { AuthNotice } from "./AuthNotice";
import { AuthSubmit } from "./AuthSubmit";
import { EnvelopeIcon } from "./EnvelopeIcon";
import { ResendButton } from "./ResendButton";
import styles from "./Auth.module.css";
import { inputOf, useAuthForm } from "./useAuthForm";

const rules = { email: validEmail, password: anyPassword, code: oneTimeCode };

const sent = {
  requestPasswordReset:
    "Bu adresle bir hesap varsa şifre yenileme bağlantısı gönderildi. E-postanı kontrol et.",
  requestOneTimeCode:
    "Bu adresle bir hesap varsa kod gönderildi. E-postandaki kodu aşağıya yaz.",
};

const remembered = (form: HTMLFormElement) =>
  (form.elements.namedItem("remember") as HTMLInputElement).checked;

export function LoginForm() {
  const form = useAuthForm(rules);
  const [codeSent, setCodeSent] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    if (!form.check(element, "email", "password")) return;

    void form.send(element, "signIn", () =>
      auth.signIn({
        email: inputOf(element, "email").value,
        password: inputOf(element, "password").value,
        remember: remembered(element),
      }),
    );
  }

  /** Both only need the address; the password may stay empty. */
  async function handleEmailRequest(
    event: MouseEvent<HTMLButtonElement>,
    action: "requestPasswordReset" | "requestOneTimeCode",
  ) {
    const element = event.currentTarget.form;
    if (!element || !form.check(element, "email")) return;

    const done = await form.send(
      element,
      action,
      () => auth[action]({ email: inputOf(element, "email").value }),
      sent[action],
    );
    if (done && action === "requestOneTimeCode") setCodeSent(true);
  }

  function handleCode(element: HTMLFormElement | null) {
    if (!element || !form.check(element, "email", "code")) return;

    void form.send(element, "signInWithCode", () =>
      auth.signInWithCode({
        email: inputOf(element, "email").value,
        code: inputOf(element, "code").value,
        remember: remembered(element),
      }),
    );
  }

  /** Enter would send the form with the password. */
  function handleCodeKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    handleCode(event.currentTarget.form);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      {...form.fieldEvents}
      className="mt-6"
    >
      <Input
        id="email"
        type="email"
        label="E-posta"
        placeholder="ornek@magazan.com"
        autoComplete="username"
        readOnly={Boolean(form.pending)}
        inputMode="email"
        aria-required
        error={form.errors.email}
        className="animate-fade-up [--enter-delay:150ms]"
      />
      <PasswordInput
        id="password"
        label="Şifre"
        placeholder="Şifren"
        autoComplete="current-password"
        aria-required
        error={form.errors.password}
        labelAction={
          <button
            type="button"
            aria-disabled={form.pending === "requestPasswordReset"}
            onClick={(event) =>
              void handleEmailRequest(event, "requestPasswordReset")
            }
            // The area is 44px high and ends where the field below begins.
            className="relative rounded-sm text-xs text-body after:absolute after:-inset-x-2 after:-top-4.5 after:-bottom-2 hover:text-ink"
          >
            <span className={styles.underlined}>Şifremi unuttum</span>
          </button>
        }
        className="mt-5 animate-fade-up [--enter-delay:190ms]"
      />
      <Checkbox
        id="remember"
        label="Beni hatırla"
        className="mt-2 animate-fade-up [--enter-delay:230ms]"
      />

      <AuthNotice notice={form.notice} />
      {form.confirming && <ResendButton form={form} />}
      <AuthSubmit
        label="Giriş yap"
        loading={form.pending === "signIn"}
        className="mt-4"
      />

      <div className="animate-fade-up [--enter-delay:320ms]">
        <div className="my-6 flex items-center gap-4 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          veya
        </div>
        <Button
          variant="secondary"
          fullWidth
          loading={form.pending === "requestOneTimeCode"}
          leadingIcon={<EnvelopeIcon />}
          onClick={(event) => void handleEmailRequest(event, "requestOneTimeCode")}
          // One line on a 375px phone; below that the text wraps.
          className="max-[30rem]:px-3 max-[30rem]:text-ui"
        >
          {codeSent ? "Yeni kod gönder" : "E-postama tek kullanımlık kod gönder"}
        </Button>
        {codeSent && (
          <div className="mt-5 animate-fade-up [--enter-delay:0ms]">
            <Input
              id="code"
              label="Tek kullanımlık kod"
              placeholder="E-postandaki kod"
              autoComplete="one-time-code"
              inputMode="numeric"
              aria-required
              error={form.errors.code}
              onKeyDown={handleCodeKey}
            />
            <Button
              variant="secondary"
              fullWidth
              loading={form.pending === "signInWithCode"}
              onClick={(event) => handleCode(event.currentTarget.form)}
              className="mt-4"
            >
              Kodla giriş yap
            </Button>
          </div>
        )}
        <AuthSwitch
          question="Hesabın yok mu?"
          href={signupItem.href}
          className="mt-4"
        />
      </div>

      <p role="status" className="sr-only">
        {form.announcement}
      </p>
    </form>
  );
}
