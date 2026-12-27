import { useRef, useState } from "react";
import { BarsIcon, CameraIcon, CheckIcon, ChatIcon } from "@/components/marketing/icons";
import { BellIcon } from "@/components/panel/icons";
import { planHighlights, plans, type PlanId } from "@/components/product-pages/pricing/pricingData";
import { dateRange, longDate, monthOf } from "@/lib/panel/format";
import { limitOf, planOf } from "@/lib/panel/limits";
import { useShop } from "~/shop";
import { Button, IconBox, Note, Progress, Screen } from "~/ui/kit";

/** One allowance of the month: how much is used, and what is left of it. */
function Allowance({ name, used, limit, unit }: { name: string; used: number; limit: number; unit: string }) {
  const left = Math.max(0, limit - used);
  const full = limit > 0 && left === 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <h3 className="font-medium">{name}</h3>
        <p className="text-muted">
          {limit > 0 ? <><strong className="text-ink">{used}</strong> / {limit}</> : "Yok"}
        </p>
      </div>
      <div className="mt-2">
        <Progress value={used} most={limit} label={name} tone={full ? "warning" : "ink"} />
      </div>
      {limit === 0 ? (
        <p className="mt-2 text-xs text-muted">Bu pakette yok.</p>
      ) : (
        <p className={full ? "mt-2 text-xs text-warning-ink" : "mt-2 text-xs text-muted"}>
          {full ? `Paketindeki ${unit} hakkı dolu` : `Kalan: ${left} ${unit}`}
        </p>
      )}
    </div>
  );
}

export function Plan() {
  const { shop, usage, state } = useShop();
  const plan = planOf(shop.plan);
  const price = plan.prices[shop.billing];
  const month = monthOf(shop.today);
  const listings = limitOf(plan.id, "listings");
  const answers = limitOf(plan.id, "answers");
  const storeLimit = limitOf(plan.id, "stores");
  const connected = state.stores.filter(({ connected }) => connected).length;

  const upgrades = plans.slice(plans.findIndex(({ id }) => id === plan.id) + 1);
  const upgradeSection = useRef<HTMLElement>(null);
  const [asked, setAsked] = useState<PlanId>();

  // A few days say little about a whole month, and no use says nothing.
  const byMonthEnd = (used: number) => Math.round((used / month.day) * month.length);
  const expected =
    month.day >= 7 && usage.listings.used + usage.answers.used > 0
      ? { listings: byMonthEnd(usage.listings.used), answers: byMonthEnd(usage.answers.used) }
      : undefined;
  const enough = expected && expected.listings <= listings && (!answers || expected.answers <= answers);

  const spent = [
    { icon: CameraIcon, tone: "accent" as const, name: "İlan taslağı", detail: `${usage.listings.approved} tanesini onayladın`, count: usage.listings.used },
    { icon: ChatIcon, tone: "dark" as const, name: "Müşteri cevabı", detail: `${usage.answers.sent} tanesi gönderildi`, count: usage.answers.used },
    { icon: BellIcon, tone: "warning" as const, name: "Stok ve fiyat uyarısı", detail: "Haktan düşmez", count: usage.alerts },
    { icon: BarsIcon, tone: "success" as const, name: "Haftalık özet", detail: "Haktan düşmez", count: usage.summaries },
  ];

  const period = month.day === 1 ? longDate(month.today) : dateRange(month.from, month.today);

  return (
    <Screen title="Paket ve kullanım" subtitle="Bu ayki hakların" back>
      <section aria-labelledby="paket" className="rounded-lg bg-ink p-4.5 text-white">
        <p className="text-ui text-on-dark-muted">Mevcut paketin</p>
        <h2 id="paket" className="mt-2 text-figure font-semibold">{plan.name}</h2>
        <p className="mt-2">{price.amount} {price.unit}</p>
        <p className="mt-2 text-ui text-on-dark-muted">
          Haklar <strong className="text-white">{longDate(month.next)}’de</strong> yenilenir · {month.daysLeft} gün kaldı
        </p>
        <Button
          look="light"
          wide
          className="mt-5"
          onClick={() => upgradeSection.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          Paketi değiştir
        </Button>
      </section>

      <section aria-labelledby="kullanim" className="mt-4 rounded-lg bg-card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id="kullanim" className="text-md font-semibold">Bu ayki kullanım</h2>
          <p className="text-xs text-muted">{shop.sample ? "örnek veri" : period}</p>
        </div>
        <div className="mt-4 grid gap-5">
          <Allowance name="Fotoğraftan ilan" used={usage.listings.used} limit={listings} unit="ilan" />
          <Allowance name="Müşteri sorusu cevabı" used={usage.answers.used} limit={answers} unit="cevap" />
          <Allowance name="Bağlı mağaza" used={connected} limit={storeLimit} unit="mağaza" />
        </div>
      </section>

      <section aria-labelledby="harcama" className="mt-4 rounded-lg bg-card p-5">
        <h2 id="harcama" className="text-md font-semibold">Haklarını nereye harcadın?</h2>
        <ul className="mt-2">
          {spent.map(({ icon, tone, name, detail, count }) => (
            <li key={name} className="flex items-center gap-3 border-t py-3">
              <IconBox icon={icon} tone={tone} />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug font-medium">{name}</p>
                <p className="text-xs text-muted">{detail}</p>
              </div>
              <p className="font-semibold">{count}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="neler" className="mt-4 rounded-lg bg-card p-5">
        <h2 id="neler" className="text-md font-semibold">Paketinde neler var?</h2>
        <ul className="mt-3 grid gap-3">
          {planHighlights(plan).map(({ text, included }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span
                aria-hidden="true"
                className={included ? "grid size-5 shrink-0 place-items-center rounded-full bg-accent text-ink" : "size-5 shrink-0"}
              >
                {included && <CheckIcon className="size-3" strokeWidth="2.5" />}
              </span>
              <span className="min-w-0 flex-1">{text}</span>
              {!included && <span className="text-xs text-muted">Bu pakette yok</span>}
            </li>
          ))}
        </ul>
      </section>

      <section ref={upgradeSection} aria-labelledby="yukselt" className="mt-4 scroll-mt-6 rounded-lg bg-card p-5">
        <h2 id="yukselt" className="text-md font-semibold">
          {upgrades.length ? "Paketini yükselt" : "En kapsamlı pakettesin"}
        </h2>
        {upgrades.length > 0 && (
          <>
            <p className="mt-1 text-ui text-muted">Ödeme henüz açık değil. Fiyatlar bilgi içindir, paketin değişmez.</p>
            <div className="mt-4 grid gap-4">
              {upgrades.map((next) => (
                <div key={next.id} className="rounded-md border border-line p-4">
                  <h3 className="font-semibold">{next.name}</h3>
                  <p className="text-ui text-muted">{next.audience}</p>
                  <p className="mt-2">
                    <span className="text-2xl font-semibold">{next.prices.monthly.amount}</span>{" "}
                    <span className="text-sm text-muted">{next.prices.monthly.unit}</span>
                  </p>
                  <ul className="mt-3 grid gap-2 text-ui">
                    {planHighlights(next).filter(({ included }) => included).map(({ text }) => (
                      <li key={text} className="flex gap-3">
                        <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth="2.5" />
                        <span className="min-w-0">{text}</span>
                      </li>
                    ))}
                  </ul>
                  <Button size="sm" wide className="mt-4" onClick={() => setAsked(next.id)}>
                    {next.name} paketine yükselt
                  </Button>
                  {asked === next.id && (
                    <div role="status" className="mt-3">
                      <Note tone="warning">{next.name} paketine geçiş henüz açılmadı. Paketin değişmedi, ücret alınmadı.</Note>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="limit" className="mt-4 rounded-lg bg-accent-soft p-5 text-sm text-info-ink">
        <h2 id="limit" className="text-md font-semibold text-ink">Limit dolarsa ne olur?</h2>
        <p className="mt-3">
          Ajan yeni ilan ya da cevap hazırlamayı durdurur ve sana haber verir. Yayındaki ilanlarına dokunmaz, uyarılar ve haftalık özet çalışmaya devam eder.
        </p>
        {expected && (
          <p className="mt-3">
            Bu hızla ay sonunda yaklaşık <strong>{expected.listings} ilan</strong> ve <strong>{expected.answers} cevap</strong> kullanmış olursun.{" "}
            {enough ? `${plan.name} paketi şimdilik yetiyor.` : "Paketindeki hak ay bitmeden dolabilir."}
          </p>
        )}
      </section>
    </Screen>
  );
}
