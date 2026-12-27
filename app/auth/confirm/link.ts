import type { EmailOtpType } from "@supabase/supabase-js";

const types: readonly string[] = ["email", "signup", "recovery", "magiclink"] satisfies EmailOtpType[];
const isKey = (value: unknown): value is string => typeof value === "string" && /^[\w.~-]{1,500}$/.test(value);

export type ConfirmLink = {
  /** Leads to the new password instead of the panel. */
  reset: boolean;
  /** What the form sends. Only known names and checked values. */
  fields: Readonly<Record<string, string>>;
} & ({ hash: string; type: EmailOtpType } | { code: string });

/**
 * What a link of an e-mail carries. `token_hash` works in every browser and
 * needs the templates from docs/AUTH.md; `code` comes from the templates of
 * Supabase and works only in the browser that asked for the e-mail.
 */
export function readLink(valueOf: (name: string) => unknown): ConfirmLink | undefined {
  const hash = valueOf("token_hash");
  const type = valueOf("type");
  const code = valueOf("code");
  // One known page and nothing else, so the link cannot lead to another site.
  const reset = type === "recovery" || valueOf("next") === "yeni-sifre";
  const next: Record<string, string> = reset ? { next: "yeni-sifre" } : {};
  if (isKey(hash) && typeof type === "string" && types.includes(type)) {
    return { reset, hash, type: type as EmailOtpType, fields: { token_hash: hash, type, ...next } };
  }
  return isKey(code) ? { reset, code, fields: { code, ...next } } : undefined;
}
