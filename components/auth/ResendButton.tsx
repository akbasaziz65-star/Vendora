import { Button } from "@/components/ui/Button";
import type { useAuthForm } from "./useAuthForm";

/** Supabase enforces the actual sending limits, including the project-wide quota. */
export function ResendButton({ form }: { form: ReturnType<typeof useAuthForm> }) {
  return (
    <Button
      type="button"
      fullWidth
      size="sm"
      variant="secondary"
      className="mt-4 max-[30rem]:px-3 max-[30rem]:text-ui"
      loading={form.pending === "resendConfirmation"}
      disabled={form.wait > 0}
      onClick={(event) => form.resend(event.currentTarget.form)}
    >
      {form.wait ? `Tekrar gönder (${form.wait} sn)` : "Doğrulama bağlantısını tekrar gönder"}
    </Button>
  );
}
