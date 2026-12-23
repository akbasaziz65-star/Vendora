"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { signupItem } from "@/components/site/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { validEmail } from "@/lib/authValidation";
import { cx } from "@/lib/cx";
import { ArrowPair } from "./ArrowPair";
import { WaveLayers } from "./WaveLayers";
import styles from "./Closing.module.css";
import { waveHandlers } from "./radialWave";

/** The envelope of the panel in small: its flap opens with the field. */
function MailGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={styles.mail}>
      <path d="M3 5h18v14H3z" />
      <path className={styles.mailLines} d="M8 11h8M8 14.5h4.5" />
      <path className={styles.mailFlap} d="M3 5.5l9 7 9-7" />
    </svg>
  );
}

/**
 * Checks the address and opens the sign-up page. The address is not stored,
 * sent or passed on: it only lives in the field.
 */
export function SignupEmailForm({ className }: { className?: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<{ message: string; announce: boolean }>();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputRef.current;
    if (!input) return;

    const message = validEmail(input);
    if (!message) {
      router.push(signupItem.href);
      return;
    }

    // Moving focus to the field reads the error out. After Enter the focus is
    // already there and nothing would be read, so the status line speaks.
    setError({ message, announce: document.activeElement === input });
    input.focus();
  }

  return (
    <form
      // Without JavaScript the browser opens the sign-up page itself. The
      // field has no `name`, so the address cannot end up in the URL.
      action={signupItem.href}
      noValidate
      onSubmit={handleSubmit}
      className={cx(
        "flex flex-col gap-3 text-left min-[30rem]:flex-row min-[30rem]:items-start",
        className,
      )}
    >
      <Input
        ref={inputRef}
        type="email"
        label="E-posta adresin"
        placeholder="ornek@magazan.com"
        autoComplete="email"
        inputMode="email"
        leadingIcon={<MailGlyph />}
        enterKeyHint="go"
        aria-required
        error={error?.message}
        helperText="Adresin saklanmaz, kayıt sayfasında yeniden yazarsın."
        onChange={() => setError(undefined)}
        className="min-w-0 flex-1"
      />
      <Button
        type="submit"
        data-arrows=""
        {...waveHandlers}
        trailingIcon={<ArrowPair />}
        // Level with the field: skips the label and the 8px under it.
        className="min-[30rem]:mt-[calc(var(--text-ui)*var(--text-ui--line-height)+0.5rem)]"
      >
        Başla
        <WaveLayers sizer="Başla" icon={<ArrowPair />}>
          Başla
        </WaveLayers>
      </Button>
      <p role="status" className="sr-only">
        {error?.announce && error.message}
      </p>
    </form>
  );
}
