"use client";

import { useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ago } from "@/lib/panel/format";
import type { Marketplace, Permission } from "@/lib/panel/types";
import { failedText, marketplaceNames } from "../names";
import { panelRoutes } from "../navigation";
import { Note, Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import { ProgressBar } from "../ProgressBar";
import { StatusBadge } from "../StatusBadge";
import { SwitchRow } from "../Switch";

const permissions: readonly { id: Permission; label: string }[] = [
  { id: "read", label: "Ürünleri ve siparişleri okuyabilir" },
  { id: "questions", label: "Müşteri sorularını alabilir" },
  { id: "publish", label: "Onayladığın ilanları yayınlayabilir" },
];
const tiles: Record<Marketplace, string> = {
  trendyol: "bg-warning text-warning-ink",
  hepsiburada: "bg-info text-info-ink",
  etsy: "bg-dark text-white",
};

export function StoresView({ plan, limit, sample }: { plan: string; limit: number; sample: boolean }) {
  const { stores, setPermission, setConnected, now } = usePanel();
  const grid = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const [outcome, setOutcome] = useState<{ text: string; undo?: Marketplace; failed?: boolean }>();
  const connected = stores.filter(({ connected }) => connected).length;
  const full = connected >= limit;

  async function change(saved: Promise<boolean>, done?: { text: string; undo?: Marketplace }) {
    setOutcome(undefined);
    // A switch keeps the focus; the button of a connection leaves with it.
    if (done) message.current?.focus({ preventScroll: true });
    setOutcome((await saved) ? done : { text: failedText, failed: true });
  }

  return (
    <>
      <Note look="warning">
        {sample && "Bu ekrandaki bağlantılar örnek. "}Vendora henüz gerçek pazaryeri hesaplarına bağlanmıyor.
      </Note>
      <div ref={message} tabIndex={-1} className="rounded-md">
        <Outcome
          text={outcome?.text}
          failed={outcome?.failed}
          onUndo={
            outcome?.undo
              ? () => change(setConnected(outcome.undo!, true), { text: "Geri alındı, bağlantı yeniden görünüyor." })
              : undefined
          }
          className="mt-4"
        />
      </div>
      <div ref={grid} className="stagger mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:items-start">
        {stores.map((store) => {
          const { marketplace } = store;
          const account = store.connected ? store.account : undefined;
          const name = marketplaceNames[marketplace];
          return (
            <section key={marketplace} aria-labelledby={marketplace} className="animate-fade-up rounded-lg bg-card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span aria-hidden="true" className={`grid size-13 shrink-0 place-items-center rounded-md text-title font-semibold ${tiles[marketplace]}`}>
                  {name[0]}
                </span>
                <div className="min-w-24 flex-1">
                  <h2 id={marketplace} className="leading-snug font-semibold">{name}</h2>
                  <p className="text-xs text-muted">{account ? account.name : "Hesap bağlı değil"}</p>
                </div>
                <StatusBadge tone={account ? "success" : "neutral"}>{account ? "Bağlı" : "Bağlı değil"}</StatusBadge>
              </div>
              {account ? (
                <>
                  <dl className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-md bg-ground px-4 py-3">
                      <dt className="text-xs text-muted">Ürün</dt>
                      <dd className="font-semibold">{account.products}</dd>
                    </div>
                    <div className="rounded-md bg-ground px-4 py-3">
                      <dt className="text-xs text-muted">Son eşitleme</dt>
                      <dd className="text-sm font-semibold">{account.syncedAt ? ago(account.syncedAt, now) : "Henüz yok"}</dd>
                    </div>
                  </dl>
                  <h3 className="mt-5 mb-2 text-2xs font-medium tracking-wider text-muted uppercase">Vendora neleri yapabilir?</h3>
                  {permissions.map(({ id, label }) => (
                    <SwitchRow
                      key={id}
                      label={label}
                      checked={store.permissions[id]}
                      onChange={(allowed) => change(setPermission(marketplace, id, allowed))}
                    />
                  ))}
                  <Button
                    size="sm"
                    variant="destructive"
                    data-disconnect=""
                    className="mt-3"
                    onClick={() =>
                      change(setConnected(marketplace, false), { text: `${name} bağlantısı kesildi.`, undo: marketplace })
                    }
                  >
                    Bağlantıyı kes<span className="sr-only">: {name}</span>
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-4 text-sm text-body">
                    {full
                      ? `Paketindeki ${limit} mağaza hakkı dolu. Bu mağazayı bağlamak için önce birini kes ya da paketini yükselt.`
                      : "Paketinde boş mağaza hakkı var. Hesap bağlama açıldığında buradan başlayacaksın."}
                  </p>
                  <Button
                    size="sm"
                    fullWidth
                    className="mt-4"
                    onClick={() =>
                      full
                        ? grid.current?.querySelector<HTMLElement>("[data-disconnect]")?.focus()
                        : setOutcome({ text: `${name} hesabı bağlama henüz açılmadı. Hiçbir bilgi gönderilmedi.`, failed: true })
                    }
                  >
                    {full ? "Önce bir mağazayı kes" : "Mağazayı bağla"}
                  </Button>
                </>
              )}
            </section>
          );
        })}
      </div>
      <section aria-labelledby="magaza-hakki" className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-4 rounded-lg bg-card p-5">
        <div className="min-w-56 flex-1">
          <h2 id="magaza-hakki" className="font-semibold">{connected} / {limit} mağaza bağlı</h2>
          <p className="text-ui text-muted">{plan} paketinde en fazla {limit} mağaza bağlanabilir.</p>
        </div>
        <ProgressBar used={connected} limit={limit} className="min-w-48 flex-1" />
        <ButtonLink href={panelRoutes.plan} size="sm" variant="secondary">Paketimi gör</ButtonLink>
      </section>
    </>
  );
}
