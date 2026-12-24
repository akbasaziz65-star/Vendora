"use client";

import { useEffect, useRef, useState } from "react";
import { ChatIcon, PlusIcon } from "@/components/marketing/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { searchable } from "@/lib/panel/format";
import type { Chat, ChatMessage } from "@/lib/panel/types";
import { ArrowUpIcon, GridIcon, SearchIcon, StarIcon } from "../icons";
import { panelRoutes } from "../navigation";
import { Note } from "../Notes";
import { SampleLabel } from "../StatusBadge";
import { AgentMessage } from "./AgentMessage";

const suggestions = ["Bugün kaç sipariş geldi?", "Kargoda bekleyenleri listele", "Yılbaşı için kampanya öner", "Stoğu azalan ürünler"];
const welcome = "Merhaba! Satış, stok, kargo ya da kampanyalarınla ilgili ne öğrenmek istersin?";
const notConnected = "Yapay zekâ henüz bağlı değil, bu yüzden cevap veremiyorum. Mesajın hiçbir yere gönderilmedi ve kaydedilmedi.";

const message = (from: ChatMessage["from"], text: string): ChatMessage => ({ id: crypto.randomUUID(), from, text });

/** Sample chats can be read. A new message gets an honest answer, not a made up one. */
export function AssistantView({ chats: saved, week, sample }: { chats: readonly Chat[]; week: string; sample: boolean }) {
  const [chats, setChats] = useState(saved);
  const [selectedId, setSelectedId] = useState<string | undefined>(saved[0]?.id);
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const chat = chats.find(({ id }) => id === selectedId);
  const messages = chat?.messages ?? [{ id: "welcome", from: "agent" as const, text: welcome }];
  const found = chats.filter(({ title }) => searchable(title).includes(searchable(search.trim())));

  const length = messages.length;
  const before = useRef({ selectedId, length });
  useEffect(() => {
    const last = before.current;
    before.current = { selectedId, length };
    // Only a new message in the same chat moves the view.
    if (length > last.length) log.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [selectedId, length]);

  function send(question: string) {
    const clean = question.trim();
    if (!clean) return field.current?.focus();
    const added = [message("seller", clean), message("agent", notConnected)];
    if (chat) {
      setChats(chats.map((other) => (other === chat ? { ...chat, messages: [...chat.messages, ...added] } : other)));
    } else {
      const id = crypto.randomUUID();
      setChats([{ id, title: clean, today: true, messages: [message("agent", welcome), ...added] }, ...chats]);
      setSelectedId(id);
    }
    setText("");
    field.current?.focus();
  }

  return (
    <main id="icerik" tabIndex={-1} className="grid gap-5 p-4 outline-none lg:h-[calc(100dvh-28px)] lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside aria-label="Sohbetler" className="flex min-h-0 flex-col rounded-xl bg-card p-4">
        <Button
          size="sm"
          fullWidth
          leadingIcon={<PlusIcon />}
          onClick={() => {
            setSelectedId(undefined);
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
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto p-1 max-lg:max-h-60">
          {([["Bugün", true], ["Daha önce", false]] as const).map(([label, today]) => {
            const group = found.filter((item) => item.today === today);
            return group.length > 0 && (
              <section key={label} className="mb-4">
                <h2 className="px-3 pb-1 text-xs text-muted">{label}</h2>
                <ul className="isolate">
                  {group.map(({ id, title }) => (
                    <li key={id}>
                      <button
                        type="button"
                        aria-current={id === selectedId || undefined}
                        onClick={() => setSelectedId(id)}
                        className="hover-fill flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-ui aria-[current=true]:bg-fill aria-[current=true]:font-medium"
                      >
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
          <h2 className="font-semibold">Henüz bağlı değil</h2>
          <p className="mt-1 text-body">{sample && "Buradaki sohbetler örnek. "}Asistan açıldığında siparişlerini, stoğunu ve satışlarını okuyarak yanıt verecek.</p>
        </div>
      </aside>

      <section aria-label="Sohbet" className="flex min-h-0 min-w-0 flex-col lg:pr-3">
        <header className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-dark text-accent">
              <StarIcon className="size-4.5" />
            </span>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-title leading-snug font-semibold">Vendora AI</h1>
                {sample && <SampleLabel />}
              </div>
              <p className="flex items-center gap-2 text-xs text-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-decor" />
                Henüz bağlı değil
              </p>
            </div>
          </div>
          <ButtonLink href={panelRoutes.overview} size="sm" leadingIcon={<GridIcon />}>Panele dön</ButtonLink>
        </header>

        <div tabIndex={0} role="log" aria-label="Mesajlar" className="min-h-0 flex-1 overflow-y-auto rounded-md p-1">
          <div ref={log} key={selectedId ?? "new"} className="grid gap-5 py-4">
            {messages.map((item) =>
              item.from === "seller" ? (
                <p key={item.id} className="ml-auto max-w-[85%] animate-fade-up rounded-lg rounded-br-sm bg-dark px-5 py-3 text-sm text-white">
                  {item.text}
                </p>
              ) : item.text === notConnected ? (
                <Note key={item.id} look="info" className="animate-fade-up [--enter-delay:150ms]">{item.text}</Note>
              ) : (
                <AgentMessage key={item.id} message={item} week={week} />
              ),
            )}
          </div>
        </div>

        <ul aria-label="Örnek sorular" className="flex flex-wrap gap-2 py-3">
          {suggestions.map((question) => (
            <li key={question}>
              <button type="button" onClick={() => send(question)} className="raise press min-h-11 rounded-full border bg-card px-4 text-xs">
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
          className="flex items-end gap-3 rounded-lg bg-card p-3 shadow-float"
        >
          <textarea
            ref={field}
            rows={2}
            maxLength={2000}
            aria-label="Mesajın"
            placeholder="Vendora AI’ya mağazanla ilgili bir şey sor…"
            value={text}
            onChange={({ target }) => setText(target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              send(text);
            }}
            className={cx("min-w-0 flex-1 resize-none rounded-md border border-transparent bg-card px-3 py-2 pointer-fine:text-sm")}
          />
          <Button type="submit" size="sm" iconOnly aria-label="Gönder"><ArrowUpIcon /></Button>
        </form>
        <p className="pt-3 text-center text-2xs text-muted">Vendora AI hata yapabilir. Önemli kararlardan önce raporları kontrol et.</p>
      </section>
    </main>
  );
}
