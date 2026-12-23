"use client";

import type { MouseEvent, SubmitEvent } from "react";
import { signupItem } from "@/components/site/navigation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { auth } from "@/lib/auth";
import { anyPassword, validEmail } from "@/lib/authValidation";
import { AuthSwitch } from "./AuthNavigation";
import { AuthNotice } from "./AuthNotice";
import { AuthSubmit } from "./AuthSubmit";
import { EnvelopeIcon } from "./EnvelopeIcon";
import styles from "./Auth.module.css";
import { inputOf, useAuthForm } from "./useAuthForm";

const rules = { email: validEmail, password: anyPassword };

export function LoginForm() {
  const form = useAuthForm(rules);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    if (!form.check(element)) return;

    void form.send(element, "signIn", () =>
      auth.signIn({
        email: inputOf(element, "email").value,
        password: inputOf(element, "password").value,
        remember: (element.elements.namedItem("remember") as HTMLInputElement)
          .checked,
      }),
    );
  }

  /** Both only need the address; the password may stay empty. */
  function handleEmailRequest(
    event: MouseEvent<HTMLButtonElement>,
    action: "requestPasswordReset" | "requestOneTimeCode",
  ) {
    const element = event.currentTarget.form;
    if (!element || !form.check(element, "email")) return;

    void form.send(element, action, () =>
      auth[action]({ email: inputOf(element, "email").value }),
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
        id="email"
        type="email"
        label="E-posta"
        placeholder="ornek@magazan.com"
        autoComplete="username"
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
              handleEmailRequest(event, "requestPasswordReset")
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
          onClick={(event) => handleEmailRequest(event, "requestOneTimeCode")}
          // One line on a 375px phone; below that the text wraps.
          className="max-[30rem]:px-3 max-[30rem]:text-ui"
        >
          E-postama tek kullanımlık kod gönder
        </Button>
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
