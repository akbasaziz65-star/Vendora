import { useRef, useState } from "react";
import { InfoIcon } from "@/components/marketing/icons";
import { failedText, marketplaceNames } from "@/components/panel/names";
import { ago } from "@/lib/panel/format";
import { limitOf, planOf } from "@/lib/panel/limits";
import type { Marketplace, Permission } from "@/lib/panel/types";
import { api } from "~/data";
import { useShop } from "~/shop";
import { Badge, Button, Empty, Note, Progress, Screen, Toggle, useToast } from "~/ui/kit";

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

type Outcome = { text: string; tone: "info" | "warning"; undo?: Marketplace };

export function Stores() {
  const { shop, state, reload } = useShop();
  const toast = useToast();
  const { stores } = state;
  const limit = limitOf(shop.plan, "stores");
  const connected = stores.filter(({ connected }) => connected).length;
  const full = connected >= limit;
  const plan = planOf(shop.plan).name;

  const grid = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<string>();
  const [asking, setAsking] = useState<Marketplace>();
  const [outcome, setOutcome] = useState<Outcome>();

  /** Every write reads again; a refusal shows the text of the web panel. */
  async function write(key: string, action: () => Promise<boolean>) {
    setBusy(key);
    const saved = await action();
    await reload();
    setBusy(undefined);
    if (!saved) toast(failedText);
    return saved;
  }

  async function changePermission(marketplace: Marketplace, permission: Permission, allowed: boolean) {
    await write(`${marketplace}-${permission}`, () => api.setPermission(marketplace, permission, allowed));
  }

  async function disconnect(marketplace: Marketplace) {
    const saved = await write(`${marketplace}-cut`, () => api.setConnected(marketplace, false));
    setAsking(undefined);
    if (saved) setOutcome({ text: `${marketplaceNames[marketplace]} bağlantısı kesildi.`, tone: "info", undo: marketplace });
  }

  async function undo(marketplace: Marketplace) {
    const saved = await write(`${marketplace}-undo`, () => api.setConnected(marketplace, true));
    setOutcome(saved ? { text: "Geri alındı, bağlantı yeniden görünüyor.", tone: "info" } : undefined);
  }

  return (
    <Screen title="Bağlı mağazalar" subtitle="Pazaryeri hesapların" back>
      <Note tone="warning" icon={InfoIcon}>
        {shop.sample && "Bu ekrandaki bağlantılar örnek. "}Vendora henüz gerçek pazaryeri hesaplarına bağlanmıyor.
      </Note>

      <section aria-labelledby="magaza-hakki" className="mt-4 rounded-lg bg-card p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="magaza-hakki" className="font-semibold">{connected} / {limit} mağaza bağlı</h2>
          <p className="text-xs text-muted">{plan} {shop.plan === "free" ? "paket" : "paketi"}</p>
        </div>
        <div className="mt-3">
          <Progress value={connected} most={limit} label="Bağlı mağaza hakkı" tone="ink" />
        </div>
      </section>

      {outcome && (
        <div role="status" className="mt-4">
          <Note tone={outcome.tone}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p>{outcome.text}</p>
              {outcome.undo && (
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() => void undo(outcome.undo!)}
                  className="min-h-11 font-medium underline underline-offset-3"
                >
                  Geri al
                </button>
              )}
            </div>
          </Note>
        </div>
      )}

      {stores.length === 0 ? (
        <div className="mt-5">
          <Empty title="Henüz pazaryeri yok">Pazaryeri hesapların burada listelenir.</Empty>
        </div>
      ) : (
        <div ref={grid} className="mt-5 grid gap-4">
          {stores.map((store) => {
            const { marketplace } = store;
            const account = store.connected ? store.account : undefined;
            const name = marketplaceNames[marketplace];
            return (
              <section key={marketplace} aria-labelledby={`store-${marketplace}`} className="rounded-lg bg-card p-5">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className={`grid size-13 shrink-0 place-items-center rounded-md text-title font-semibold ${tiles[marketplace]}`}>
                    {name[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id={`store-${marketplace}`} className="leading-snug font-semibold">{name}</h2>
                    <p className="truncate text-xs text-muted">{account ? `Bağlı hesap: ${account.name}` : "Hesap bağlı değil"}</p>
                  </div>
                  <Badge tone={account ? "success" : "neutral"} round>{account ? "Bağlı" : "Bağlı değil"}</Badge>
                </div>

                {account ? (
                  <>
                    <p className="mt-4 text-sm text-body">
                      {account.products} ürün · son eşitleme {account.syncedAt ? ago(account.syncedAt, shop.now) : "henüz yok"}
                    </p>
                    <div className="mt-1">
                      {permissions.map(({ id, label }) => (
                        <div key={id} className="flex min-h-13 items-center justify-between gap-4 border-t text-sm">
                          <span>{label}</span>
                          <Toggle
                            label={`${name}: ${label}`}
                            on={store.permissions[id]}
                            disabled={Boolean(busy)}
                            change={(allowed) => void changePermission(marketplace, id, allowed)}
                          />
                        </div>
                      ))}
                    </div>
                    {asking === marketplace ? (
                      <div role="group" aria-label={`${name} bağlantısını kes`} className="mt-3 rounded-md border border-line p-4">
                        <p className="text-sm">{name} bağlantısı kesilsin mi?</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" look="danger" busy={busy === `${marketplace}-cut`} onClick={() => void disconnect(marketplace)}>
                            Evet, kes
                          </Button>
                          <Button size="sm" look="secondary" onClick={() => setAsking(undefined)}>Vazgeç</Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-disconnect=""
                        disabled={Boolean(busy)}
                        onClick={() => setAsking(marketplace)}
                        className="press mt-2 flex min-h-11 items-center font-medium text-danger-ink disabled:opacity-50"
                      >
                        Bağlantıyı kes<span className="sr-only">: {name}</span>
                      </button>
                    )}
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
                      wide
                      look="secondary"
                      className="mt-4"
                      onClick={() =>
                        full
                          ? grid.current?.querySelector<HTMLElement>("[data-disconnect]")?.focus()
                          : setOutcome({ text: `${name} hesabı bağlama henüz açılmadı. Hiçbir bilgi gönderilmedi.`, tone: "warning" })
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
      )}

    </Screen>
  );
}
