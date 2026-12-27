import type { Metadata } from "next";
import { BarsIcon, CameraIcon, ChatIcon, CheckIcon } from "@/components/marketing/icons";
import { order } from "@/components/marketing/service-previews/order";
import { BellIcon } from "@/components/panel/icons";
import { Metric } from "@/components/panel/Metric";
import { PanelPage } from "@/components/panel/PanelPage";
import styles from "@/components/panel/plan/Plans.module.css";
import { UpgradePlans } from "@/components/panel/plan/UpgradePlans";
import { UsageStores } from "@/components/panel/stores/UsageStores";
import { UsageRow } from "@/components/panel/UsageRow";
import { planHighlights } from "@/components/product-pages/pricing/pricingData";
import { dateRange, longDate, monthOf } from "@/lib/panel/format";
import { limitOf, planOf } from "@/lib/panel/limits";
import { getShop, getUsage } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Paket ve kullanım — Vendora" };

export default async function PlanPage() {
  const [usage, { today }] = await Promise.all([getUsage(), getShop()]);
  const plan = planOf(usage.plan);
  const price = plan.prices[usage.billing];
  const month = monthOf(today);
  const listings = limitOf(plan.id, "listings");
  const answers = limitOf(plan.id, "answers");

  // A few days say little about a whole month, and no use says nothing.
  const byMonthEnd = (used: number) => Math.round((used / month.day) * month.length);
  const expected =
    month.day >= 7 && (usage.listings.used > 0 || (answers > 0 && usage.answers.used > 0))
      ? { listings: byMonthEnd(usage.listings.used), answers: byMonthEnd(usage.answers.used) }
      : undefined;
  const enough = expected && expected.listings <= listings && (!answers || expected.answers <= answers);

  const spent = [
    { icon: CameraIcon, colors: "bg-accent text-ink", name: "İlan taslağı", detail: `${usage.listings.approved} tanesini onayladın`, count: usage.listings.used },
    { icon: ChatIcon, colors: "bg-dark text-white", name: "Müşteri cevabı", detail: `${usage.answers.sent} tanesi gönderildi`, count: usage.answers.used },
    { icon: BellIcon, colors: "bg-warning text-warning-ink", name: "Stok ve fiyat uyarısı", detail: "Haktan düşmez", count: usage.alerts },
    { icon: BarsIcon, colors: "bg-success text-success-ink", name: "Haftalık özet", detail: "Haktan düşmez", count: usage.summaries },
  ];

  return (
    <PanelPage title="Paket ve kullanım" lead="Hangi pakette olduğunu, ne kadar hakkın kaldığını ve yükseltme seçeneklerini gör.">
      <div data-cascade="" className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="paket" className="flex flex-col items-start rounded-xl bg-ink p-5 text-white md:p-6">
          <div className="flex w-full items-center justify-between gap-3">
            <p className="text-ui text-on-dark-muted">Mevcut paketin</p>
            <span className={`${styles.period} rounded-full bg-accent px-3 py-1 text-xs font-medium text-ink`}>
              {usage.billing === "monthly" ? "Aylık" : "Yıllık"}
            </span>
          </div>
          <h2 id="paket" className={`${styles.name} mt-2 text-figure`}><span>{plan.name}</span></h2>
          <p className="mt-2">{price.amount} {price.unit}</p>
          <p className="mt-2 text-ui text-on-dark-muted">
            Haklarının yenileneceği tarih: <strong className="text-white">{longDate(month.next)}</strong> · {month.daysLeft} gün kaldı
          </p>
          {/* The same days as in the line above it. */}
          <div aria-hidden="true" className={`${styles.days} mt-4`}>
            {Array.from({ length: month.length }, (_, index) => (
              <i
                key={index}
                style={order(index)}
                data-over={index + 1 < month.day || undefined}
                data-today={index + 1 === month.day || undefined}
              />
            ))}
          </div>
          <ul className={`${styles.features} mt-5 grid w-full gap-3 border-t border-shell pt-5 text-ui`}>
            {planHighlights(plan)
              .filter(({ included }) => included)
              .map(({ text }, index) => (
                <li key={text} style={order(index)} className="flex gap-3">
                  <span aria-hidden="true" className={`${styles.mark} grid size-5 shrink-0 place-items-center rounded-full bg-accent text-ink`}>
                    <CheckIcon className="size-3" strokeWidth="2.5" />
                  </span>
                  <span className="min-w-0">{text}</span>
                </li>
              ))}
          </ul>
        </section>

        <section aria-labelledby="kullanim" className="rounded-xl bg-card p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 id="kullanim" className="text-title font-semibold">Bu ayki kullanım</h2>
            <p className="text-xs text-muted">{month.day === 1 ? longDate(month.today) : dateRange(month.from, month.today)}</p>
          </div>
          <div className="mt-4 grid gap-5">
            <UsageRow name="Fotoğraftan ilan" used={usage.listings.used} limit={listings} unit="ilan" />
            {answers > 0 && <UsageRow name="Müşteri sorusu cevabı" used={usage.answers.used} limit={answers} unit="cevap" />}
            <UsageStores limit={limitOf(plan.id, "stores")} />
          </div>
        </section>
      </div>

      <UpgradePlans current={plan.id} />

      <div data-cascade="" className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <section aria-labelledby="harcama" className="rounded-xl bg-card p-5 md:p-6">
          <h2 id="harcama" className="text-title font-semibold">Haklarını nereye harcadın?</h2>
          <ul data-cascade="" className="mt-4">
            {spent.map(({ icon: Icon, colors, name, detail, count }, index) => (
              <li key={name} className="flex items-center gap-3 border-t py-3">
                <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-md ${colors}`}>
                  <Icon className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug font-medium">{name}</p>
                  <p className="text-xs text-muted">{detail}</p>
                </div>
                <p className="font-semibold"><Metric value={String(count)} delay={260 + index * 70} /></p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="limit" className="rounded-xl bg-accent-soft p-5 text-sm text-info-ink md:p-6">
          <h2 id="limit" className="text-title font-semibold text-ink">Limit dolarsa ne olur?</h2>
          <p className="mt-3">
            Ajan yeni ilan ya da cevap hazırlamayı durdurur ve sana haber verir. Yayındaki ilanlarına dokunmaz, uyarılar ve haftalık özet çalışmaya devam eder.
          </p>
          {expected && (
            <p className="mt-3">
              Bu hızla ay sonunda yaklaşık <strong>{expected.listings} ilan</strong>
              {answers > 0 && <> ve <strong>{expected.answers} cevap</strong></>} kullanmış olursun.{" "}
              {enough ? `${plan.name} paketi şimdilik yetiyor.` : "Paketindeki hak ay bitmeden dolabilir."}
            </p>
          )}
        </section>
      </div>
    </PanelPage>
  );
}
