import { useState } from "react";
import { BoxIcon, ClockIcon } from "@/components/marketing/icons";
import { TagIcon } from "@/components/panel/icons";
import { failedText, requestedText } from "@/components/panel/names";
import { cx } from "@/lib/cx";
import { ago } from "@/lib/panel/format";
import type { Alert, AlertKind } from "@/lib/panel/types";
import { api } from "~/data";
import { useShop } from "~/shop";
import { Badge, Button, Chips, Empty, IconBox, Note, Screen, type Icon, type Tone } from "~/ui/kit";
import { UndoBar } from "./queue/UndoBar";

const kinds: Record<AlertKind, { label: string; tone: Tone; icon: Icon }> = {
  stock: { label: "Stok", tone: "warning", icon: BoxIcon },
  price: { label: "Fiyat", tone: "info", icon: TagIcon },
  idle: { label: "Durgun ürün", tone: "neutral", icon: ClockIcon },
};
const kindOrder = ["stock", "price", "idle"] as const;

export function Alerts() {
  const { shop, state, reload } = useShop();
  const [filter, setFilter] = useState<AlertKind | "all">("all");
  const [busy, setBusy] = useState<{ id: string; status: Alert["status"] }>();
  const [last, setLast] = useState<{ text: string; ids?: readonly string[] }>();
  const open = state.alerts.filter(({ status }) => status === "open");
  const rows = open.filter(({ kind }) => filter === "all" || kind === filter);
  const count = (kind: AlertKind) => open.filter((alert) => alert.kind === kind).length;

  async function change(id: string, status: Alert["status"], text: string) {
    if (busy) return;
    setBusy({ id, status });
    setLast(undefined);
    const saved = await api.setAlertStatus(id, status);
    await reload();
    setBusy(undefined);
    setLast(saved ? { text, ids: status === "open" ? undefined : [id] } : { text: failedText });
  }

  const figures = [
    ["Aktif", open.length],
    ["Yeni", open.filter(({ fresh }) => fresh).length],
    ["Ele alınan", state.alerts.filter(({ status }) => status === "handled").length],
  ] as const;

  return (
    <>
      <Screen title="Uyarılar" subtitle="Stok ve fiyat sorunları büyümeden önce." back>
        <dl className="mb-4.5 grid grid-cols-3 gap-2">
          {figures.map(([label, figure], index) => (
            <div key={label} className={cx("rounded-lg px-5 py-4", index ? "bg-card" : "bg-dark text-white")}>
              <dt className={cx("text-ui whitespace-nowrap", index ? "text-muted" : "text-on-dark-muted")}>
                {label}
                {index === 2 && <span className="sr-only">, son 7 günde</span>}
              </dt>
              <dd className="mt-1 text-[1.375rem] leading-tight font-semibold">{figure}</dd>
            </div>
          ))}
        </dl>
        <Chips
          label="Uyarı türü"
          value={filter}
          choose={setFilter}
          options={[
            { value: "all", label: "Tümü", count: open.length },
            ...kindOrder.map((kind) => ({ value: kind, label: kinds[kind].label, count: count(kind) })),
          ]}
        />
        {rows.length ? (
          <ul aria-label="Uyarılar" className="grid gap-3">
            {rows.map((alert) => {
              const { label, tone, icon } = kinds[alert.kind];
              return (
                <li key={alert.id} className="rounded-lg bg-card p-5">
                  <div className="flex items-start gap-3">
                    <IconBox icon={icon} tone={tone} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <Badge round tone={tone}>{label}</Badge>
                        {alert.fresh && <Badge round tone="dark">Yeni</Badge>}
                        {ago(alert.raisedAt, state.now)}
                      </p>
                      <h2 className="mt-1 text-md leading-snug font-semibold">{alert.title}</h2>
                    </div>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {alert.facts.map((fact) => <li key={fact} className="rounded-full bg-fill px-3 py-1 text-2xs">{fact}</li>)}
                  </ul>
                  <div className="mt-3"><Note>{alert.suggestion}</Note></div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 px-4! leading-tight"
                      busy={busy?.id === alert.id && busy.status === "handled"}
                      disabled={Boolean(busy)}
                      onClick={() => void change(alert.id, "handled", requestedText(alert.action))}
                    >
                      {alert.action}
                    </Button>
                    <Button
                      size="sm"
                      look="secondary"
                      busy={busy?.id === alert.id && busy.status === "dismissed"}
                      disabled={Boolean(busy)}
                      onClick={() => void change(alert.id, "dismissed", `“${alert.title}” uyarısı yoksayıldı.`)}
                    >
                      Yoksay<span className="sr-only">: {alert.title}</span>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty title={open.length ? "Bu türde uyarı yok" : "Açık uyarı yok"}>
            Stok ya da fiyatla ilgili bir sorun görüldüğünde önerisiyle birlikte burada çıkar.
          </Empty>
        )}
        <p className="mt-4 text-center text-xs text-muted">Otomatik kontrol henüz başlamadı{shop.sample && ", uyarılar örnek"}.</p>
      </Screen>
      <UndoBar
        last={last}
        undo={() => last?.ids && void change(last.ids[0], "open", "Geri alındı, uyarı yeniden listede.")}
        forget={() => setLast(undefined)}
      />
    </>
  );
}
