"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { cx } from "@/lib/cx";
import { saveSettings } from "@/lib/panel/actions";
import type { ShopSettings, Tone } from "@/lib/panel/types";
import { Avatar } from "../Avatar";
import { ChoiceBar, tones } from "../ChoiceBar";
import { FocusLine } from "../FocusLine";
import { StarIcon } from "../icons";
import { useLeaveGuard } from "../listings/useLeaveGuard";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import review from "../queue/Review.module.css";
import { SwitchRow } from "../Switch";

/** The same answer in both tones. The seller stands in for the customer and is
    greeted by their own name, or by none while the field is empty. */
const examples: Record<Tone, (name: string) => string> = {
  formal: (name) =>
    `${name ? `Sayın ${name}` : "Merhaba"}, kupamız bulaşık makinesinde yıkanabilir. İyi günler dileriz.`,
  friendly: (name) =>
    `Merhaba${name && ` ${name.split(/\s+/)[0]}`}, evet, kupamızı bulaşık makinesinde yıkayabilirsin. İyi günlerde kullan!`,
};
const languages = [
  { value: "tr", label: "Türkçe" },
  { value: "both", label: "Türkçe + İngilizce" },
] as const;

type Toggle = { [K in keyof ShopSettings]: ShopSettings[K] extends boolean ? K : never }[keyof ShopSettings];

export function SettingsForm({ fullName, storeName, email }: { fullName: string; storeName: string; email: string }) {
  const { settings, save } = usePanel();
  const [draft, setDraft] = useState(settings);
  const [profile, setProfile] = useState({ fullName, storeName });
  const [errors, setErrors] = useState<Partial<typeof profile>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<boolean>();
  const [stored, setStored] = useState({ draft, profile });
  const changed = profile.fullName !== stored.profile.fullName || profile.storeName !== stored.profile.storeName ||
    (Object.keys(draft) as (keyof ShopSettings)[]).some((key) => draft[key] !== stored.draft[key]);
  useLeaveGuard(changed);
  // From the fields and not from the props, so the sample answer follows the typing.
  const person = profile.fullName.trim();
  const shop = profile.storeName.trim();

  function change(part: Partial<ShopSettings>) {
    setDraft({ ...draft, ...part });
    setSaved(undefined);
  }
  function rename(part: Partial<typeof profile>) {
    setProfile({ ...profile, ...part });
    setSaved(undefined);
  }
  async function submit(form: HTMLFormElement) {
    const missing = {
      fullName: profile.fullName.trim() ? undefined : "Adını ve soyadını yaz.",
      storeName: profile.storeName.trim() ? undefined : "Mağaza adını yaz.",
    };
    setErrors(missing);
    const first = missing.fullName ? "fullName" : missing.storeName && "storeName";
    if (first) return form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
    setBusy(true);
    setSaved(undefined);
    const ok = await save(() => saveSettings(draft, profile));
    if (ok) setStored({ draft, profile });
    setSaved(ok);
    setBusy(false);
  }
  const toggle = (name: Toggle, label: string, help: string) => (
    <SwitchRow label={label} help={help} checked={draft[name]} onChange={(checked) => change({ [name]: checked })} />
  );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy) void submit(event.currentTarget);
      }}
      data-cascade=""
      className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start"
    >
      <section aria-labelledby="profil" className="relative rounded-xl bg-card p-5 md:p-6">
        <h2 id="profil" className="text-title font-semibold">Profil</h2>
        <Avatar name={profile.fullName || email} className="mt-4 size-16 text-title" />
        <div className="mt-5 grid gap-4">
          <Input
            label="Ad soyad"
            name="fullName"
            autoComplete="name"
            maxLength={120}
            value={profile.fullName}
            error={errors.fullName}
            onChange={({ target }) => rename({ fullName: target.value })}
          />
          <Input
            label="Mağaza adı"
            name="storeName"
            autoComplete="organization"
            maxLength={120}
            value={profile.storeName}
            error={errors.storeName}
            onChange={({ target }) => rename({ storeName: target.value })}
          />
          <Input
            label="E-posta"
            type="email"
            value={email}
            readOnly
            autoComplete="off"
            helperText="E-posta adresini değiştirme henüz açılmadı."
          />
        </div>
        <FocusLine />
      </section>

      <div data-cascade="" className="grid gap-4">
        <section aria-labelledby="ajan" className="rounded-xl bg-card p-5 md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-md bg-dark text-accent">
              <StarIcon className="size-4" />
            </span>
            <h2 id="ajan" className="text-title font-semibold">Ajan nasıl çalışsın?</h2>
          </div>
          <Row label="Cevap tonu" help="Müşterilere yazılan cevapların dili">
            <ChoiceBar look="setting" label="Cevap tonu" value={draft.tone} onChange={(tone) => change({ tone })} choices={tones} />
          </Row>
          <div className="my-4 rounded-lg bg-accent-soft px-4 py-3 wrap-anywhere">
            <h3 className="text-xs font-medium text-info-ink">
              {shop ? `${shop} adına örnek cevap` : "Örnek cevap"}
            </h3>
            <p
              key={draft.tone}
              style={{ "--side": draft.tone === "formal" ? 1 : -1 } as CSSProperties}
              className={cx(review.tone, "mt-1 text-sm")}
            >{examples[draft.tone](person)}</p>
          </div>
          <Row label="İlan dili" help="Etsy gibi yurt dışı pazaryerleri için İngilizce de yazılabilir">
            <ChoiceBar
              look="setting"
              label="İlan dili"
              value={draft.bilingual ? "both" : "tr"}
              onChange={(value) => change({ bilingual: value === "both" })}
              choices={languages}
            />
          </Row>
          <div className="mt-4">
            {toggle("autoDraft", "Taslakları kendiliğinden hazırla", "Yeni bir soru ya da fotoğraf geldiğinde ajan beklemeden taslak yazar. Onay yine senden.")}
            {toggle("warnWhenUnsure", "Emin olmadığında beni uyar", "Ürün bilgisinde olmayan bir şey sorulursa taslağın üstüne uyarı koyar.")}
          </div>
        </section>

        <section aria-labelledby="bildirimler" className="rounded-xl bg-card p-5 md:p-6">
          <h2 id="bildirimler" className="text-title font-semibold">Bildirimler</h2>
          <p className="mb-4 text-xs text-muted">Bildirim ve e-posta gönderimi henüz başlamadı. Tercihin açıldığında geçerli olacak.</p>
          {toggle("notifyQueue", "Onay bekleyen iş olduğunda", "Telefonuna bildirim gelir.")}
          {toggle("notifyAlerts", "Stok ve fiyat uyarıları", "Yeni bir uyarı çıktığında bildirim gelir.")}
          {toggle("summaryMail", "Haftalık özet e-postası", "Her pazartesi sabahı e-postana gelir.")}
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Outcome
            failed={saved === false}
            text={saved === undefined ? undefined : !saved ? "Kayıt doğrulanamadı. Bilgilerini kontrol edip tekrar dene."
              : changed ? "Son yaptığın değişiklikler henüz kaydedilmedi." : "Kaydedildi."}
            className="min-w-60 flex-1"
          />
          <Button type="submit" aria-disabled={busy}><SwapLabel>{busy ? "Kaydediliyor…" : "Kaydet"}</SwapLabel></Button>
        </div>
      </div>
    </form>
  );
}

function Row({ label, help, children }: { label: string; help: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-44 flex-1">
        <p className="text-ui font-medium">{label}</p>
        <p className="text-xs text-muted">{help}</p>
      </div>
      {children}
    </div>
  );
}
