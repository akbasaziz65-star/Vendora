import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { signOut } from "@/lib/authActions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hesabın — Vendora" };

/** Stands in until the dashboard is built from the design. */
export default async function PanelPage() {
  const supabase = await createClient();
  // Asks the service, so an account that was closed meanwhile is out at once.
  const { data } = (await supabase?.auth.getUser()) ?? {};
  if (!supabase || !data?.user) redirect("/giris");

  // Row level security leaves only the row of this person.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, store_name")
    .maybeSingle();

  const rows = [
    ["Ad soyad", profile?.full_name],
    ["Mağaza adı", profile?.store_name],
    ["E-posta", data.user.email],
  ];

  return (
    <>
      <h1 className="headline text-auth">
        Hesabın <em>açık.</em>
      </h1>
      <p className="mt-3 text-sm text-body">Yönetim paneli hazırlanıyor.</p>
      <Card className="mt-6">
        <dl className="grid gap-4">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-medium">{value || "Belirtilmedi"}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <form action={signOut} className="mt-6">
        <Button type="submit" variant="secondary" fullWidth>
          Çıkış yap
        </Button>
      </form>
    </>
  );
}
