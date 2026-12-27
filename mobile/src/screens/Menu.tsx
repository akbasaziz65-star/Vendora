import { useState } from "react";
import { BarsIcon, LinkIcon } from "@/components/marketing/icons";
import { BellIcon, ChevronRightIcon, GaugeIcon, LogoutIcon, SlidersIcon, StarOutlineIcon } from "@/components/panel/icons";
import { marketplaceNames } from "@/components/panel/names";
import { initials } from "@/lib/panel/format";
import { limitOf, planOf } from "@/lib/panel/limits";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useLoad, useShop } from "~/shop";
import { Button, Failed, IconBox, Loading, Screen, type Icon } from "~/ui/kit";

const istanbul = { timeZone: "Europe/Istanbul" } as const;
const dayOf = new Intl.DateTimeFormat("tr-TR", { day: "numeric", ...istanbul });
const monthOf = new Intl.DateTimeFormat("tr-TR", { month: "long", ...istanbul });

/** 15–21 Aralık, 29 Kasım – 4 Aralık: the year is left out, as in the design. */
function weekText(from: Date, to: Date) {
  const fromMonth = monthOf.format(from);
  const toMonth = monthOf.format(to);
  return fromMonth === toMonth
    ? `${dayOf.format(from)}–${dayOf.format(to)} ${toMonth}`
    : `${dayOf.format(from)} ${fromMonth} – ${dayOf.format(to)} ${toMonth}`;
}

type Row = { label: string; subtitle: string; icon: Icon; tone: "warning" | "success" | "accent" | "neutral" | "info" | "dark"; badge?: number; open: () => void };

/** The menu list: one card, rows separated by a light line inset by the card padding. */
function Rows({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2.5 px-1 text-xs font-medium tracking-[2px] text-muted uppercase">{title}</h2>
      <ul className="overflow-hidden rounded-lg bg-card">
        {rows.map((row, index) => (
          <li key={row.label} className={index > 0 ? "relative before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-line" : undefined}>
            <button type="button" onClick={row.open} className="press flex min-h-21 w-full items-center gap-4 px-4 text-left">
              <IconBox icon={row.icon} tone={row.tone} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{row.label}</span>
                <span className="block truncate text-xs text-muted">{row.subtitle}</span>
              </span>
              {row.badge !== undefined && row.badge > 0 && (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-warning px-1.5 text-2xs font-medium text-ink">{row.badge}</span>
              )}
              <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Menu() {
  const { seller, shop, state, usage } = useShop();
  const nav = useNav();
  const [signingOut, setSigningOut] = useState(false);
  const summary = useLoad(() => api.summary());

  if (summary.error && summary.data === undefined) {
    return (
      <Screen title="Menü" subtitle={seller.storeName}>
        <Failed retry={() => void summary.reload()} />
      </Screen>
    );
  }
  if (summary.loading && summary.data === undefined) {
    return (
      <Screen title="Menü" subtitle={seller.storeName}>
        <Loading />
      </Screen>
    );
  }

  const freshAlerts = state.alerts.filter((alert) => alert.status === "open" && alert.fresh).length;
  const connected = state.stores.filter((store) => store.connected).map((store) => marketplaceNames[store.marketplace]);
  const plan = planOf(usage.plan);
  const listingLimit = limitOf(usage.plan, "listings");
  const report = summary.data;

  const signOut = async () => {
    setSigningOut(true);
    await api.auth.signOut();
  };

  return (
    <Screen title="Menü" subtitle={seller.storeName}>
      <button
        type="button"
        onClick={() => nav.go({ name: "settings" })}
        className="press flex w-full items-center gap-4 rounded-lg bg-dark p-4.5 text-left text-white"
      >
        <span aria-hidden="true" className="grid size-13 shrink-0 place-items-center rounded-full bg-accent text-md font-semibold text-ink">{initials(seller.name)}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-md font-semibold">{seller.name}</span>
          <span className="block text-xs text-on-dark-muted">
            {plan.name} paketi · {connected.length} mağaza bağlı
          </span>
        </span>
        <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-on-dark-muted" />
      </button>

      <Rows
        title="Ajan"
        rows={[
          { label: "Uyarılar", subtitle: "Stok ve fiyat uyarıları", icon: BellIcon, tone: "warning", badge: freshAlerts, open: () => nav.go({ name: "alerts" }) },
          {
            label: "Haftalık özet",
            subtitle: report ? `${weekText(report.from, report.to)} · ${report.points.length} madde` : "Henüz özet yok",
            icon: BarsIcon,
            tone: "success",
            open: () => nav.go({ name: "summary" }),
          },
          { label: "Vendora AI", subtitle: "Mağazanla ilgili her şeyi sor", icon: StarOutlineIcon, tone: "accent", open: () => nav.go({ name: "assistant" }) },
        ]}
      />

      <Rows
        title="Hesap"
        rows={[
          {
            label: "Bağlı mağazalar",
            subtitle: connected.length > 0 ? connected.join(", ") : "Bağlı mağaza yok",
            icon: LinkIcon,
            tone: "info",
            open: () => nav.go({ name: "stores" }),
          },
          {
            label: "Paket ve kullanım",
            subtitle: `${plan.name} · ${usage.listings.used}/${listingLimit} ilan`,
            icon: GaugeIcon,
            tone: "neutral",
            open: () => nav.go({ name: "plan" }),
          },
          { label: "Ayarlar", subtitle: "Ton, bildirimler, özet e-postası", icon: SlidersIcon, tone: "dark", open: () => nav.go({ name: "settings" }) },
        ]}
      />

      {shop.sample && <p className="mt-6 text-center text-xs text-muted">Örnek mağaza verisi gösteriliyor.</p>}

      <div className="mt-6 mb-4">
        <Button look="danger" wide icon={LogoutIcon} busy={signingOut} onClick={() => void signOut()}>
          Çıkış yap
        </Button>
      </div>
    </Screen>
  );
}
