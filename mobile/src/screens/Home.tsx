import { BarsIcon, CameraIcon, ChatIcon } from "@/components/marketing/icons";
import { BellIcon, InboxIcon, SearchIcon } from "@/components/panel/icons";
import { dayKey, initials } from "@/lib/panel/format";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useLoad, useShop } from "~/shop";
import { Button, Card, Empty, Failed, Heading, Loading, Screen, type Icon } from "~/ui/kit";
import { OrderRow } from "./Orders";

const shortcuts: { label: string; icon: Icon; route: "listings" | "queue" | "questions" | "summary" }[] = [
  { label: "Fotoğraf", icon: CameraIcon, route: "listings" },
  { label: "Onay", icon: InboxIcon, route: "queue" },
  { label: "Sorular", icon: ChatIcon, route: "questions" },
  { label: "Özet", icon: BarsIcon, route: "summary" },
];

export function Home() {
  const { seller, shop, state } = useShop();
  const nav = useNav();
  const page = useLoad(async () => {
    const [orders, overview] = await Promise.all([api.orders(100), api.overview()]);
    return { orders, agent: overview.agent };
  });

  if (!page.data) {
    return (
      <Screen header={<span className="sr-only">Genel bakış</span>}>
        {page.error ? <Failed retry={() => void page.reload()} /> : <Loading />}
      </Screen>
    );
  }

  const { orders, agent } = page.data;
  const todayOrders = orders.filter((order) => dayKey(order.orderedAt) === dayKey(shop.today)).length;
  const pending = state.drafts.filter((draft) => draft.decision === "pending");
  const pendingListings = pending.filter((draft) => draft.type === "listing").length;
  const pendingAnswers = pending.length - pendingListings;
  const freshAlerts = state.alerts.some((alert) => alert.status === "open" && alert.fresh);

  return (
    <Screen
      header={
        <header className="mb-5 flex items-center gap-3">
          <span aria-hidden="true" className="grid size-11.5 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold">{initials(seller.name)}</span>
          <div className="min-w-0 flex-1">
            <h1 className="text-title font-semibold leading-tight">{seller.firstName ? `Merhaba, ${seller.firstName}!` : "Merhaba!"}</h1>
            <p className="text-xs text-muted">{todayOrders > 0 ? `Mağazan bugün ${todayOrders} sipariş aldı` : "Bugün henüz sipariş yok"}</p>
          </div>
          <button type="button" aria-label="Siparişleri ara" onClick={() => nav.go({ name: "orders" })} className="press grid size-11 shrink-0 place-items-center rounded-full bg-card">
            <SearchIcon className="size-4.5" />
          </button>
          <button type="button" aria-label={freshAlerts ? "Uyarılar, yeni uyarı var" : "Uyarılar"} onClick={() => nav.go({ name: "alerts" })} className="press relative grid size-11 shrink-0 place-items-center rounded-full bg-card">
            <BellIcon className="size-4.5" />
            {freshAlerts && <span aria-hidden="true" className="absolute top-2.5 right-3 size-2 rounded-full bg-warning ring-2 ring-card" />}
          </button>
        </header>
      }
    >
      <Card dark className="flex h-44 flex-col justify-between p-5">
        <div>
        <p className="text-xs text-on-dark-muted">Onayını bekliyor</p>
        {pending.length > 0 ? (
          <p className="mt-1 text-[2.25rem] leading-tight font-semibold">{pending.length} iş</p>
        ) : (
          <p className="mt-1 text-[1.5rem] leading-tight font-semibold">Hepsi tamam</p>
        )}
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="text-sm leading-relaxed">
            {pending.length > 0 ? (
              <>
                <p>{pendingListings} ilan taslağı</p>
                <p>{pendingAnswers} müşteri cevabı</p>
              </>
            ) : (
              <p className="text-on-dark-muted">Onayını bekleyen iş yok. Ajan yeni taslak hazırlayınca burada görünür.</p>
            )}
          </div>
          <Button look="accent" size="sm" onClick={() => nav.go({ name: "queue" })}>İncele</Button>
        </div>
      </Card>

      <Card className="mt-5 flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-ui font-semibold">Ajan bu hafta</p>
          {shop.sample && <p className="text-xs text-muted">örnek veri</p>}
        </div>
        <div className="flex gap-6 text-center">
          {[
            { value: agent.listings, label: "ilan" },
            { value: agent.answers, label: "cevap" },
            { value: agent.alerts, label: "uyarı" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-title font-semibold">{stat.value}</p>
              <p className="text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </Card>

      <nav aria-label="Kısayollar" className="mt-5 grid grid-cols-4 gap-2.5">
        {shortcuts.map((shortcut, index) => {
          const Shown = shortcut.icon;
          const first = index === 0;
          return (
            <button
              key={shortcut.route}
              type="button"
              onClick={() => nav.go({ name: shortcut.route })}
              className={`press flex h-21 flex-col items-center justify-center gap-2 rounded-lg text-2xs font-medium ${first ? "bg-accent" : "bg-card"}`}
            >
              <span aria-hidden="true" className={`grid size-9.5 place-items-center rounded-full ${first ? "bg-white text-ink" : "bg-dark text-white"}`}>
                <Shown className="size-4" />
              </span>
              {shortcut.label}
            </button>
          );
        })}
      </nav>

      <Heading link={{ text: "Tümü", open: () => nav.go({ name: "orders" }) }}>Son siparişler</Heading>
      {orders.length === 0 ? (
        <Empty title="Henüz sipariş yok">Mağazan bağlandığında gelen siparişler burada listelenir.</Empty>
      ) : (
        <ul className="grid gap-3">
          {orders.slice(0, 3).map((order, index) => (
            <OrderRow key={order.number} order={order} index={index} />
          ))}
        </ul>
      )}
    </Screen>
  );
}
