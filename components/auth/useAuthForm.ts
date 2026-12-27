import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ChangeEvent, FocusEvent } from "react";
import { auth, type AuthError, type AuthField, type AuthResult, type FieldErrors } from "@/lib/auth";
import type { FieldRule } from "@/lib/authValidation";

export type Notice = {
  /** Changes with every result, so the same one is shown and read again. */
  key: number;
  error?: AuthError;
  /** What has been done and what comes next. */
  success?: string;
};

/**
 * Checks and results of an account form. The values stay in the fields and are
 * read once, when they are sent; no copy of a password sits in state.
 *
 * A field is found by its `id`, one of AuthField. It has no `name`, so without
 * JavaScript the browser has nothing to put into a request.
 */
export function useAuthForm(rules: Partial<Record<AuthField, FieldRule>>) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [announcement, setAnnouncement] = useState("");
  const [notice, setNotice] = useState<Notice>({ key: 0 });
  const [pending, setPending] = useState<string>();
  const [confirmationEmail, setConfirmationEmail] = useState<string>();
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  function resetConfirmation() {
    setConfirmationEmail(undefined);
    setWait(0);
    setNotice(({ key }) => ({ key }));
  }

  /** Shows exactly these errors and goes to the first. False without any. */
  function showErrors(form: HTMLFormElement, found: FieldErrors) {
    const first = inputsOf(form).find((input) => found[fieldOf(input)]);

    // Moving the focus reads the error out. After Enter in the same field it
    // does not move, so the status line speaks.
    const stays = first === document.activeElement;
    // Before the state: handleFocus runs right here and must not win.
    first?.focus();
    setErrors(found);
    setAnnouncement((stays && first && found[fieldOf(first)]) || "");
    return first !== undefined;
  }

  /** Checks all fields, or only the ones an action needs. */
  function check(form: HTMLFormElement, ...only: AuthField[]) {
    const found: FieldErrors = {};
    for (const input of inputsOf(form)) {
      const field = fieldOf(input);
      if (!only.length || only.includes(field)) found[field] = rules[field]?.(input);
    }
    return !showErrors(form, found);
  }

  async function send(
    form: HTMLFormElement,
    action: string,
    request: () => Promise<AuthResult>,
    /** For a success that does not open the account. */
    success?: string,
  ): Promise<boolean> {
    if (pending) return false;
    const email = action === "signUp" || action === "signIn" ? inputOf(form, "email").value.trim() : undefined;
    if (action !== "resendConfirmation") resetConfirmation();
    else setNotice(({ key }) => ({ key }));
    setPending(action);

    const result = await request().catch(
      (): AuthResult => ({
        ok: false,
        error: { code: navigator.onLine ? "server_error" : "network_error" },
      }),
    );
    if (result.ok && result.signedIn) {
      // The button stays busy until the account is on the screen.
      router.replace("/panel");
      return true;
    }
    setPending(undefined);
    if (email && inputOf(form, "email").value.trim() === email) {
      if (action === "signUp" && result.ok) {
        setConfirmationEmail(email);
        setWait(60);
      } else if (!result.ok && result.error.code === "email_not_confirmed") {
        setConfirmationEmail(email);
      }
    }
    if (action === "resendConfirmation" && (result.ok || result.error.code === "email_rate_limited")) setWait(60);
    if (result.ok) {
      setNotice(({ key }) => ({ key: key + 1, success }));
      return true;
    }

    const { error } = result;
    if (error.code === "validation_error" && showErrors(form, error.fieldErrors))
      return false;
    setNotice(({ key }) => ({ key: key + 1, error }));
    return false;
  }

  function resend(form: HTMLFormElement | null) {
    if (!form || pending || wait || !confirmationEmail) return;
    if (inputOf(form, "email").value.trim() !== confirmationEmail) {
      resetConfirmation();
      return;
    }
    void send(form, "resendConfirmation", () => auth.resendConfirmation({ email: confirmationEmail }),
      "Bu adreste doğrulama bekleyen bir kayıt varsa yeni bağlantı için gelen kutunu ve spam klasörünü kontrol et. En son gelen bağlantıyı kullan.");
  }

  /** On the way to another text field, checks the ones already filled in. */
  function handleFocus(event: FocusEvent<HTMLFormElement>) {
    const target: EventTarget = event.target;
    // Not for buttons, links and the checkbox: a message that appears between
    // press and release would move them away from under the pointer.
    if (!isTextField(target)) return;

    const found: FieldErrors = {};
    for (const input of inputsOf(event.currentTarget)) {
      if (input === target || !isTextField(input) || !input.value) continue;
      const field = fieldOf(input);
      const error = errors[field] ? undefined : rules[field]?.(input);
      if (error) found[field] = error;
    }

    const [message] = Object.values(found);
    if (!message) return;
    setErrors((current) => ({ ...current, ...found }));
    setAnnouncement(message);
  }

  /** Typing removes an error once it no longer applies and never adds one. */
  function handleChange(event: ChangeEvent<HTMLFormElement>) {
    const target: EventTarget = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const field = fieldOf(target);
    if (field === "email" && confirmationEmail && target.value.trim() !== confirmationEmail) resetConfirmation();
    if (!errors[field] || rules[field]?.(target) === errors[field]) return;
    setErrors((current) => ({ ...current, [field]: undefined }));
    setAnnouncement("");
  }

  return {
    errors,
    announcement,
    notice,
    pending,
    confirming: Boolean(confirmationEmail),
    wait,
    resend,
    resetConfirmation,
    check,
    send,
    fieldEvents: { onFocus: handleFocus, onChange: handleChange },
  };
}

export function inputOf(form: HTMLFormElement, field: AuthField) {
  return form.elements.namedItem(field) as HTMLInputElement;
}

function inputsOf(form: HTMLFormElement) {
  return [...form.elements].filter(
    (element): element is HTMLInputElement =>
      element instanceof HTMLInputElement,
  );
}

function fieldOf(input: HTMLInputElement) {
  return input.id as AuthField;
}

function isTextField(target: EventTarget): target is HTMLInputElement {
  return target instanceof HTMLInputElement && target.type !== "checkbox";
}
