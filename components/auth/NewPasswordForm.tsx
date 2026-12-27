"use client";

import type { SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { auth } from "@/lib/auth";
import { newPassword } from "@/lib/authValidation";
import { AuthNotice } from "./AuthNotice";
import { LockMark } from "./LockMark";
import { inputOf, useAuthForm } from "./useAuthForm";

const rules = { password: newPassword };

export function NewPasswordForm() {
  const form = useAuthForm(rules);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    if (!form.check(element)) return;
    void form.send(element, "updatePassword", () =>
      auth.updatePassword({ password: inputOf(element, "password").value }),
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} {...form.fieldEvents} className="mt-6">
      <LockMark closed={form.pending === "updatePassword"} />
      <PasswordInput
        id="password"
        label="Yeni şifre"
        placeholder="Bir şifre belirle"
        autoComplete="new-password"
        aria-required
        helperText="En az 8 karakter kullan."
        error={form.errors.password}
      />
      <AuthNotice notice={form.notice} />
      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={form.pending === "updatePassword"}
        className="mt-6"
      >
        Şifreyi kaydet
      </Button>
      <p role="status" className="sr-only">
        {form.announcement}
      </p>
    </form>
  );
}
