"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

/** A plain form, so it also works before or without JavaScript. */
export function ConfirmForm({ fields }: { fields: Readonly<Record<string, string>> }) {
  const [sent, setSent] = useState(false);
  return (
    <form
      method="post"
      action="/auth/confirm/onay"
      onSubmit={(event) => {
        // The link works once: a second click would find it used.
        if (sent) event.preventDefault();
        setSent(true);
      }}
      className="mt-6"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button type="submit" size="lg" fullWidth loading={sent}>
        Devam et
      </Button>
    </form>
  );
}
