"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChatIcon, PlusIcon } from "@/components/marketing/icons";
import { order } from "@/components/marketing/service-previews/order";
import { Button, ButtonLink } from "@/components/ui/Button";
import { showIndicator, slideIndicator, SlidingIndicator } from "@/components/ui/SlidingIndicator";
import { cx } from "@/lib/cx";
import { askAgent, deleteChat } from "@/lib/panel/actions";
import { searchable } from "@/lib/panel/format";
import type { Chat, ChatRefusal } from "@/lib/panel/types";
import { ArrowUpIcon, GridIcon, SearchIcon, StarIcon } from "../icons";
import { failedText } from "../names";
import { panelRoutes } from "../navigation";
import { Note, Outcome } from "../Notes";
import { SampleLabel } from "../StatusBadge";
import { AgentMessage } from "./AgentMessage";
import styles from "./Assistant.module.css";

const suggestions = ["Bugün kaç sipariş geldi?", "Kargoda bekleyenleri listele", "Yılbaşı için kampanya öner", "Stoğu azalan ürünler"];
const welcome = "Merhaba! Satış, stok, kargo ya da kampanyalarınla ilgili ne öğrenmek istersin?";
const known = "Siparişlerini, satışlarını, stoğunu, kargoyu, uyarılarını ve paket hakkını hemen yanıtlayabilir, kampanya önerebilirim.";

/** Why a question got no answer. It is not stored then. */
const reasons: Record<ChatRefusal | "lost", string> = {
  lost: "Bağlantı koptu. Sayfayı yenile, yanıt yoksa yeniden sor.",
  not_connected: `Serbest sorular için yapay zekâ henüz bağlı değil. ${known}`,
  busy: `Yapay zekâ hizmeti şu an yoğun, bu soruya yanıt yazamadım. ${known}`,
  running: "Başka bir sorun hâlâ yanıtlanıyor. Biraz sonra yeniden dene.",
  minute: "Çok hızlı gidiyoruz. Bir dakika sonra yeniden dene.",
  day: `Bugünkü serbest soru hakkın doldu, yarın yenilenir. ${known}`,
  site_day: `Yapay zekâ bugün daha fazla soru yanıtlayamıyor, yarın yeniden dene. ${known}`,
  full: "Bu sohbet doldu. Yeni sohbet açıp sorabilirsin.",
  chats: "En fazla 50 sohbet saklanıyor. Eski bir sohbeti silip yeniden dene.",
  missing: "Bu sohbet bulunamadı. Sayfayı yenileyip tekrar bak.",
  failed: "Yanıt yazılamadı. Yeniden deneyebilirsin.",
};

/** A question on its way, until the stored chat has it. */
type Asked = { chatId?: string; before: number; text: string; failure?: string };

/** Questions about the shop are answered from its figures, free ones by the model. */
export function AssistantView({ chats, week, sample, connected }: {
  chats: readonly Chat[];
  week: string;
  sample: boolean;
  /** A model answers free questions. */
  connected: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string | undefined>(chats[0]?.id);
  const [asked, setAsked] = useState<Asked>();
  /** Changes when the seller opens another chat, not when a new one gets its id. */
  const [view, setView] = useState(0);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState<boolean>();
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const rooms = useRef<HTMLDivElement>(null);
  /** Row of the open chat, null for a new one. Undefined before the first look. */
  const row = useRef<HTMLElement | null>(undefined);
  /** Messages sent so far. Each one lets the arrow of the button fly. */
  const [flights, setFlights] = useState(0);
  const chat = chats.find(({ id }) => id === selectedId);
  const messages = chat?.messages ?? [{ id: "welcome", from: "agent" as const, text: welcome }];
  const found = chats.filter(({ title }) => searchable(title).includes(searchable(search.trim())));

  const arrived = asked && (chats.find(({ id }) => id === asked.chatId)?.messages.length ?? 0) > asked.before;
  const deliveredIndex = asked && arrived && asked.chatId === selectedId ? asked.before : -1;
  const waiting = arrived ? undefined : asked;
  const shown = waiting?.chatId === selectedId ? waiting : undefined;
  const answering = Boolean(waiting && !waiting.failure);

  const length = messages.length + (shown ? (shown.failure ? 2 : 1) : 0);
  const before = useRef({ view, length });
  useEffect(() => {
    const last = before.current;
    before.current = { view, length };
    // Only a new message in the same chat moves the view.
    if (view === last.view && length !== last.length) log.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [view, length]);

  // The mark behind the open chat glides over from the last one.
  useLayoutEffect(() => {
    const last = row.current;
    const next = rooms.current?.querySelector<HTMLElement>("[aria-current=true]") ?? null;
    row.current = next;
    if (last === undefined || !next || next === last) return;
    if (last?.isConnected) slideIndicator(last, next);
    else showIndicator(next);
  }, [selectedId, chats, search]);

  function open(id?: string) {
    setSelectedId(id);
    setView((last) => last + 1);
    setAsking(false);
    setDeleted(undefined);
  }

  async function send(question: string) {
    const clean = question.trim();
    if (!clean) return field.current?.focus();
    if (busy.current || answering) return;
    busy.current = true;
    const next: Asked = { chatId: chat?.id, before: chat?.messages.length ?? 0, text: clean };
    setAsked(next);
    setDeleted(undefined);
    setText("");
    setFlights((count) => count + 1);
    field.current?.focus();
    const result = await askAgent(chat?.id ?? null, clean).catch(() => ({ refused: "lost" as const }));
    busy.current = false;
    if ("refused" in result) return setAsked({ ...next, failure: reasons[result.refused] });
    setAsked({ ...next, chatId: result.chat });
    // Unless the seller looks at another chat by now.
    setSelectedId((last) => (last === next.chatId ? result.chat : last));
  }

  async function remove() {
    if (!chat) return;
    setDeleting(true);
    const done = await deleteChat(chat.id).catch(() => false);
    setDeleting(false);
    if (done) open(chats.find(({ id }) => id !== chat.id)?.id);
    setAsking(false);
    setDeleted(done);
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <main id="icerik" tabIndex={-1} className="grid gap-5 p-4 outline-none lg:h-[calc(100dvh-28px)] lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside aria-label="Sohbetler" className={cx(styles.side, "flex min-h-0 flex-col rounded-xl bg-card p-4")}>
        <Button
          size="sm"
          fullWidth
          leadingIcon={<PlusIcon />}
          className={styles.new}
          onClick={() => {
            open();
            field.current?.focus();
          }}
        >
          Yeni sohbet
        </Button>
        <div className="relative mt-4">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-body" />
          <input
            type="search"
            aria-label="Sohbetlerde ara"
            placeholder="Sohbetlerde ara"
            value={search}
            onChange={({ target }) => setSearch(target.value)}
            className="h-11 w-full rounded-full border border-transparent bg-fill pr-4 pl-11 pointer-fine:text-ui"
          />
        </div>
        <div ref={rooms} className="isolate mt-4 min-h-0 flex-1 overflow-y-auto p-1 max-lg:max-h-60">
          {([["Bugün", true], ["Daha önce", false]] as const).map(([label, today]) => {
            const group = found.filter((item) => item.today === today);
            return group.length > 0 && (
              <section key={label} className="mb-4">
                <h2 className="px-3 pb-1 text-xs text-muted">{label}</h2>
                <ul>
                  {group.map(({ id, title }) => (
                    <li key={id}>
                      <button
                        type="button"
                        aria-current={id === selectedId || undefined}
                        onClick={() => open(id)}
                        className="group/chat hover-fill flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-ui aria-[current=true]:font-medium"
                      >
                        <SlidingIndicator className="text-fill group-aria-[current=true]/chat:visible [&>:first-child]:rounded-md [&>:last-child]:rounded-md" />
                        <ChatIcon className="size-4" />
                        <span className="truncate">{title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <p role="status" className="px-3 text-ui text-muted">{!found.length && (search ? "Sohbet bulunamadı" : "Henüz sohbet yok")}</p>
        </div>
        <div className="rounded-lg bg-accent-soft p-4 text-xs">
          <h2 className="font-semibold">Yanıtlar nereden geliyor?</h2>
          <p className="mt-1 text-body">
            {sample && "Mağazandaki veriler örnek, yanıtlar da onları anlatır. "}
            Sipariş, satış, stok, kargo, uyarı, paket hakkı ve kampanya önerisi soruları panelindeki verilerden yanıtlanır.
            {connected
              ? " Diğer sorular satış toplamların ve ürün bilgilerinle birlikte dış bir yapay zekâ hizmetine gider."
              : " Diğer sorular için yapay zekâ henüz bağlı değil."}
          </p>
        </div>
      </aside>

      <section aria-label="Sohbet" className="flex min-h-0 min-w-0 flex-col lg:pr-3">
        <header className={cx(styles.head, "flex flex-wrap items-center justify-between gap-3 py-3")}>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className={cx(styles.orb, "grid size-12 shrink-0 place-items-center rounded-full bg-dark text-accent")}>
              <StarIcon className="size-4.5" />
            </span>
            <div>
              <div className="flex items-center gap-3">
                <h1 ref={heading} tabIndex={-1} className="text-title leading-snug font-semibold">Vendora AI</h1>
                {sample && <SampleLabel />}
              </div>
              <p className="flex items-center gap-2 text-xs text-muted">
                <span aria-hidden="true" className={connected ? "size-2 rounded-full bg-success-ink" : "size-2 rounded-full bg-decor"} />
                {connected ? "Bağlı" : "Yalnız mağaza soruları"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {chat && !asking && (
              <Button size="sm" variant="secondary" disabled={answering} onClick={() => setAsking(true)}>Sohbeti sil</Button>
            )}
            <ButtonLink href={panelRoutes.overview} size="sm" leadingIcon={<GridIcon />}>Panele dön</ButtonLink>
          </div>
        </header>
        {chat && asking && (
          <div className="mb-2 flex flex-wrap items-center gap-3 rounded-lg bg-card px-5 py-4">
            <p className="min-w-0 flex-1 text-sm font-medium wrap-break-word">“{chat.title}” geri getirilemez. Silinsin mi?</p>
            <Button size="sm" variant="destructive" disabled={deleting} onClick={remove}>{deleting ? "Siliniyor…" : "Evet, sil"}</Button>
            <Button size="sm" variant="secondary" disabled={deleting} onClick={() => setAsking(false)}>Vazgeç</Button>
          </div>
        )}
        <Outcome
          failed={deleted === false}
          text={deleted === undefined ? undefined : deleted ? "Sohbet silindi." : failedText}
          className="mb-2"
        />

        <div tabIndex={0} role="log" aria-label="Mesajlar" className="min-h-0 flex-1 overflow-y-auto rounded-md p-1">
          <div ref={log} key={view} className="grid grid-cols-[minmax(0,1fr)] gap-5 py-4">
            {messages.map((item, index) =>
              item.from === "seller" ? (
                <SellerMessage key={item.id} alreadyShown={index === deliveredIndex}>
                  {item.text}
                </SellerMessage>
              ) : (
                <AgentMessage key={item.id} message={item} week={week} />
              ),
            )}
            {shown && <SellerMessage>{shown.text}</SellerMessage>}
            {shown && !shown.failure && (
              <p className="animate-fade-up text-sm text-body [--enter-delay:150ms]">Yanıt hazırlanıyor… Yaklaşık 20 saniyeyi geçmez.</p>
            )}
            {shown?.failure && (
              <Note look="info" className={styles.note}>
                <p>{shown.failure}</p>
                <button type="button" onClick={() => send(shown.text)} className="min-h-11 rounded-sm font-medium underline underline-offset-3">
                  Yeniden dene
                </button>
              </Note>
            )}
          </div>
        </div>

        <ul aria-label="Örnek sorular" className={cx(styles.asks, "flex flex-wrap gap-2 py-3")}>
          {suggestions.map((question, index) => (
            <li key={question} style={order(index)}>
              <button type="button" disabled={answering} onClick={() => send(question)} className="raise press min-h-11 rounded-full border bg-card px-4 text-xs disabled:opacity-60">
                {question}
              </button>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(text);
          }}
          className={cx(styles.field, "flex items-end gap-3 rounded-lg bg-card p-3 shadow-float")}
        >
          <textarea
            ref={field}
            rows={2}
            maxLength={1000}
            aria-label="Mesajın"
            placeholder="Vendora AI’ya mağazanla ilgili bir şey sor…"
            value={text}
            onChange={({ target }) => setText(target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              send(text);
            }}
            className="min-w-0 flex-1 resize-none rounded-md border border-transparent bg-card px-3 py-2 pointer-fine:text-sm"
          />
          <Button type="submit" size="sm" iconOnly aria-label="Gönder" disabled={answering}>
            <span key={flights} className={cx("grid", flights > 0 && styles.launch)}><ArrowUpIcon /></span>
          </Button>
        </form>
        <p className="pt-3 text-center text-2xs text-muted">Vendora AI hata yapabilir. Müşteri adı, telefon gibi kişisel bilgileri yazma.</p>
      </section>
    </main>
  );
}

// The pending bubble has already flown in when its saved copy arrives.
function SellerMessage({ children, alreadyShown }: { children: string; alreadyShown?: boolean }) {
  return (
    <p className={cx(!alreadyShown && styles.sent, "ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-dark px-5 py-3 text-sm wrap-break-word whitespace-pre-line text-white")}>
      {children}
    </p>
  );
}
