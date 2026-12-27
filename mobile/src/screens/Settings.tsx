import { useRef, useState } from "react";
import { AlertIcon, CheckIcon } from "@/components/marketing/icons";
import type { ShopSettings, Tone } from "@/lib/panel/types";
import { api } from "~/data";
import { useShop } from "~/shop";
import { Avatar, Button, Card, Field, Note, Screen, Segments, Toggle } from "~/ui/kit";
import { LeaveGuard } from "./listings/LeaveGuard";

const tones = [{ value: "friendly", label: "Samimi" }, { value: "formal", label: "Resmi" }] as const;
const languages = [{ value: "tr", label: "Türkçe" }, { value: "both", label: "TR + EN" }] as const;
/** The same answer in both tones. */
const examples: Record<Tone, string> = {
  formal: "Merhaba Selin Hanım, kupamız bulaşık makinesinde yıkanabilir. İyi günler dileriz.",
  friendly: "Merhaba Selin, evet, kupamızı bulaşık makinesinde yıkayabilirsin. İyi günlerde kullan!",
};

type Switch = { [K in keyof ShopSettings]: ShopSettings[K] extends boolean ? K : never }[keyof ShopSettings];
type Profile = { fullName: string; storeName: string };

export function Settings() {
  const { seller, state, reload } = useShop();
  const root = useRef<HTMLFormElement>(null);
  const [settings, setSettings] = useState(state.settings);
  const [profile, setProfile] = useState<Profile>({ fullName: seller.fullName, storeName: seller.storeName });
  const all = JSON.stringify([settings, profile.fullName.trim(), profile.storeName.trim()]);
  const [stored, setStored] = useState(all);
  const [errors, setErrors] = useState<Partial<Profile>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<boolean>();
  const changed = all !== stored;
  const shop = profile.storeName.trim();

  function change(part: Partial<ShopSettings>) {
    setSettings((last) => ({ ...last, ...part }));
    setSaved(undefined);
  }
  function rename(part: Partial<Profile>) {
    setProfile((last) => ({ ...last, ...part }));
    setErrors((last) => ({ ...last, ...Object.fromEntries(Object.keys(part).map((name) => [name, undefined])) }));
    setSaved(undefined);
  }

  async function save() {
    if (busy) return;
    const missing = {
      fullName: profile.fullName.trim() ? undefined : "Adını ve soyadını yaz.",
      storeName: shop ? undefined : "Mağaza adını yaz.",
    };
    setErrors(missing);
    setSaved(undefined);
    if (missing.fullName || missing.storeName) {
      // After React has marked the fields.
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setBusy(true);
    const done = await api.saveSettings(settings, { fullName: profile.fullName.trim(), storeName: shop });
    if (done) setStored(all);
    setSaved(done);
    await reload();
    setBusy(false);
  }

  const row = (name: Switch, label: string, help: string) => (
    <div className="flex items-center gap-4 border-t border-line py-3.5 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="text-ui font-medium">{label}</p>
        <p className="text-xs text-muted">{help}</p>
      </div>
      <Toggle label={label} on={settings[name]} change={(on) => change({ [name]: on })} disabled={busy} />
    </div>
  );

  return (
    <>
      <Screen title="Ayarlar" subtitle="Profil, ajan ve bildirimler" back>
        <form
          ref={root}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
          className="grid grid-cols-[minmax(0,1fr)] gap-4.5"
        >
          <Card>
            <div className="mb-3 flex items-center gap-3">
              <Avatar name={profile.fullName.trim() || seller.email} large />
              <h2 className="text-base font-semibold">Profil</h2>
            </div>
            <div className="grid gap-4">
              <Field label="Ad soyad" autoComplete="name" maxLength={120} disabled={busy} className="bg-ground!" value={profile.fullName} error={errors.fullName} onChange={({ target }) => rename({ fullName: target.value })} />
              <Field label="Mağaza adı" autoComplete="organization" maxLength={120} disabled={busy} className="bg-ground!" value={profile.storeName} error={errors.storeName} onChange={({ target }) => rename({ storeName: target.value })} />
              <Field label="E-posta" type="email" readOnly autoComplete="off" className="bg-ground! text-muted" value={seller.email} hint="E-posta adresini değiştirme henüz açılmadı." />
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Ajan nasıl çalışsın?</h2>
            <h3 className="mt-3 mb-2 text-ui font-medium">Cevap tonu</h3>
            <Segments label="Cevap tonu" value={settings.tone} choose={(tone) => change({ tone })} options={tones} disabled={busy} />
            <div className="mt-2.5 rounded-md bg-accent-soft px-3.5 py-2.5 text-info-ink wrap-anywhere">
              <p className="text-2xs">{shop ? `${shop} adına örnek cevap` : "Örnek cevap"}</p>
              <p className="mt-0.5 text-ui">{examples[settings.tone]}</p>
            </div>
            <h3 className="mt-4 mb-2 text-ui font-medium">İlan dili</h3>
            <Segments label="İlan dili" value={settings.bilingual ? "both" : "tr"} choose={(value) => change({ bilingual: value === "both" })} options={languages} disabled={busy} />
            <div className="mt-3.5">
              {row("autoDraft", "Taslakları kendiliğinden hazırla", "Yeni bir soru ya da fotoğraf geldiğinde ajan beklemeden taslak yazar. Onay yine senden.")}
              {row("warnWhenUnsure", "Emin olmadığında beni uyar", "Ürün bilgisinde olmayan bir şey sorulursa taslağın üstüne uyarı koyar.")}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Bildirimler</h2>
            <p className="mb-3.5 text-xs text-muted">Bildirim ve e-posta gönderimi henüz başlamadı. Tercihin açıldığında geçerli olacak.</p>
            {row("notifyQueue", "Onay bekleyen iş olduğunda", "Telefonuna bildirim gelir.")}
            {row("notifyAlerts", "Stok ve fiyat uyarıları", "Yeni bir uyarı çıktığında bildirim gelir.")}
            {row("summaryMail", "Haftalık özet e-postası", "Her pazartesi sabahı e-postana gelir.")}
          </Card>

          <div className="grid gap-3">
            <div role="status" className="empty:hidden">
              {saved !== undefined ? (
                <Note tone={saved ? "info" : "danger"} icon={saved ? CheckIcon : AlertIcon}>
                  {saved ? "Kaydedildi." : "Kaydedilemedi. Bağlantını kontrol edip tekrar dene."}
                </Note>
              ) : changed && !busy ? (
                <p className="text-center text-xs text-muted">Kaydedilmemiş değişiklik var</p>
              ) : null}
            </div>
            <Button type="submit" wide busy={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</Button>
          </div>
        </form>
      </Screen>
      <LeaveGuard unsaved={changed} />
    </>
  );
}
