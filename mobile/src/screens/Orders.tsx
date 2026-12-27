import { useState } from "react";
import { money, searchable } from "@/lib/panel/format";
import type { Order } from "@/lib/panel/types";
import { api } from "~/data";
import { useLoad } from "~/shop";
import { Avatar, Empty, Failed, Loading, Screen } from "~/ui/kit";

const dayMonth = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "Europe/Istanbul" });

const statusLooks: Record<Order["status"], { tone: string; label: string }> = {
  delivered: { tone: "bg-success text-success-ink", label: "Teslim edildi" },
  shipped: { tone: "bg-info text-info-ink", label: "Kargoda" },
  preparing: { tone: "bg-track text-body", label: "Hazırlanıyor" },
  cancelled: { tone: "bg-danger text-danger-ink", label: "İptal edildi" },
};

/** Plain pill, as wide as its words. */
function StatusPill({ status }: { status: Order["status"] }) {
  const { tone, label } = statusLooks[status];
  return <span className={`inline-block rounded-sm px-2.5 py-0.5 text-2xs font-medium whitespace-nowrap ${tone}`}>{label}</span>;
}

/** One order: name and date on the left, amount and status on the right. Shared with Home. */
export function OrderRow({ order, index }: { order: Order; index: number }) {
  return (
    <li className="flex items-center gap-3 rounded-lg bg-card p-3">
      <Avatar name={order.customer} index={index} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{order.customer}</p>
        <p className="text-xs text-muted">{dayMonth.format(order.orderedAt)} · #{order.number}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="text-sm font-medium">{money(order.total)}</p>
        <StatusPill status={order.status} />
      </div>
    </li>
  );
}

export function Orders() {
  const [query, setQuery] = useState("");
  const orders = useLoad(() => api.orders(100));

  if (!orders.data) {
    return (
      <Screen title="Siparişler" back>
        {orders.error ? <Failed retry={() => void orders.reload()} /> : <Loading />}
      </Screen>
    );
  }

  const needle = searchable(query.trim());
  const shown = needle
    ? orders.data.filter((order) => searchable(order.customer).includes(needle) || order.number.toLowerCase().includes(needle))
    : orders.data;

  return (
    <Screen title="Siparişler" back subtitle={`${orders.data.length} sipariş`}>
      <label className="mb-4 block">
        <span className="sr-only">Sipariş ara</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Müşteri adı ya da sipariş no"
          className="h-12.5 w-full rounded-md border border-line bg-card px-4 text-base placeholder:text-muted"
        />
      </label>

      {orders.error && <p role="alert" className="mb-3 text-xs text-danger-ink">Siparişler yenilenemedi. Bağlantını kontrol edip tekrar dene.</p>}

      {orders.data.length === 0 ? (
        <Empty title="Henüz sipariş yok">Mağazan bağlandığında gelen siparişler burada listelenir.</Empty>
      ) : shown.length === 0 ? (
        <Empty title="Aramana uyan sipariş yok">“{query.trim()}” için sonuç çıkmadı. Müşteri adını ya da sipariş numarasını kontrol et.</Empty>
      ) : (
        <ul className="grid gap-3">
          {shown.map((order, index) => (
            <OrderRow key={order.number} order={order} index={index} />
          ))}
        </ul>
      )}
    </Screen>
  );
}
