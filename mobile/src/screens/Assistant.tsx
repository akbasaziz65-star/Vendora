import { useEffect, useRef, useState } from "react";
import { AlertIcon, ClockIcon } from "@/components/marketing/icons";
import { ArrowUpIcon } from "@/components/panel/icons";
import { dateRange, lastSevenDays } from "@/lib/panel/format";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useLoad, useShop } from "~/shop";
import { Failed, Loading, Note, Screen } from "~/ui/kit";
import { ChevronLeftIcon } from "~/ui/icons";
import { ChatsSheet } from "./assistant/ChatsSheet";
import { AgentMessage, FromAgent, SellerMessage, Waiting } from "./assistant/Messages";
import { chatReasons } from "./assistant/reasons";

// All of these are answered from the tables, so they work without a model.
const suggestions = ["Onay bekleyenleri listele", "Stoğu azalanlar", "Yılbaşı için kampanya öner", "Bugün kaç sipariş geldi?"];
const aboutWaiting = /onay\w*\s+bekl/i;

/** A question on its way, until the stored chat has it. */
type Asked = { chatId?: string; before: number; text: string; failure?: string };

export function Assistant() {
  const { seller, shop, state, reload: reloadShop } = useShop();
  const nav = useNav();
  const { data: chats, error, reload } = useLoad(api.chats);
  /** `null` is a new chat; until the seller chooses, the latest one is open. */
  const [chosen, setChosen] = useState<string | null>();
  const [asked, setAsked] = useState<Asked>();
  const [history, setHistory] = useState(false);
  const [text, setText] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);

  const openId = chosen === undefined ? chats?.[0]?.id : (chosen ?? undefined);
  const chat = chats?.find(({ id }) => id === openId);
  const messages = chat?.messages ?? [];
  const arrived = asked?.chatId && (chats?.find(({ id }) => id === asked.chatId)?.messages.length ?? 0) > asked.before;
  const waiting = arrived ? undefined : asked;
  const shown = waiting?.chatId === openId ? waiting : undefined;
  const answering = Boolean(waiting && !waiting.failure);
  const pending = state.drafts.filter(({ decision }) => decision === "pending");
  const listings = pending.filter(({ type }) => type === "listing").length;
  const week = lastSevenDays(state.now);

  // The newest message stays in sight: on opening, on a new one and when the keyboard takes its place.
  const length = messages.length + (shown ? (shown.failure ? 2 : 1) : 0);
  const loaded = Boolean(chats);
  useEffect(() => {
    if (!loaded || !length) return;
    const show = () => end.current?.scrollIntoView({ block: "end" });
    show();
    window.addEventListener("resize", show);
    return () => window.removeEventListener("resize", show);
  }, [loaded, openId, length]);

  function open(id?: string) {
    setChosen(id ?? null);
    setHistory(false);
  }

  async function send(question: string) {
    const clean = question.trim();
    if (!clean) return field.current?.focus();
    if (answering || !chats) return;
    const next: Asked = { chatId: openId, before: messages.length, text: clean };
    setAsked(next);
    setText("");
    const result = await api.askAgent(openId ?? null, clean);
    if ("refused" in result) {
      setAsked({ ...next, failure: chatReasons[result.refused] });
      // The answer may have been written although it did not get here.
      if (result.refused === "offline") await reload();
      return;
    }
    await reload();
    // Unless the seller looks at another chat by now.
    setChosen((last) => ((last === undefined ? next.chatId : (last ?? undefined)) === next.chatId ? result.chat : last));
    // Hidden once the chat has the answer. It is said when the chats could not be read.
    setAsked({ ...next, chatId: result.chat, failure: chatReasons.offline });
    await reloadShop();
  }

  return (
    <>
      <Screen
        header={
          <header className="sticky -top-6 z-raised -mx-5 -mt-6 mb-1 flex items-center gap-3 bg-ground px-5 pt-6 pb-3">
            <button type="button" aria-label="Geri" onClick={nav.back} className="press grid size-11 shrink-0 place-items-center rounded-full bg-card">
              <ChevronLeftIcon className="size-4.5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.3px]">Vendora AI</h1>
              <p className="text-xs text-muted">{shop.sample ? "Mağaza asistanın, örnek verilerle" : "Mağaza asistanın"}</p>
            </div>
            <button type="button" aria-label="Sohbetler" disabled={!chats} onClick={() => setHistory(true)} className="press grid size-11 shrink-0 place-items-center rounded-full bg-card disabled:opacity-50">
              <ClockIcon className="size-4.5" />
            </button>
          </header>
        }
        footer={
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send(text);
            }}
          >
            {/* With the keyboard open only the field stays. */}
            <ul aria-label="Örnek sorular" className="no-bar -mx-5 flex gap-1.5 overflow-x-auto px-5 pt-2 pb-2 [@media(max-height:35rem)]:hidden">
              {suggestions.map((question) => (
                <li key={question} className="shrink-0">
                  <button type="button" disabled={answering || !chats} onClick={() => void send(question)} className="press min-h-9 rounded-full border border-line bg-card px-3.5 text-xs disabled:opacity-60">{question}</button>
                </li>
              ))}
            </ul>
            <div className="flex items-end gap-2 rounded-xl bg-card p-1.75 pl-4.5 shadow-float">
              <textarea
                ref={field}
                rows={1}
                maxLength={1000}
                aria-label="Mesajın"
                placeholder="Vendora AI’ya sor…"
                enterKeyHint="send"
                value={text}
                onChange={({ target }) => setText(target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  void send(text);
                }}
                className="no-bar field-sizing-content max-h-28 min-w-0 flex-1 resize-none self-center py-2 text-md outline-none!"
              />
              <button type="submit" aria-label="Gönder" disabled={answering || !chats} className="press grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white disabled:opacity-50">
                <ArrowUpIcon className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-2xs text-muted [@media(max-height:35rem)]:hidden">Vendora AI hata yapabilir. Ad, telefon gibi kişisel bilgi yazma.</p>
          </form>
        }
      >
        {!chats ? (
          error ? <Failed retry={() => void reload()} /> : <Loading />
        ) : (
          <div role="log" aria-label="Mesajlar" className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-3">
            {!messages.length && (
              <FromAgent>
                <p>
                  Merhaba{seller.firstName && ` ${seller.firstName}`}!{" "}
                  {pending.length > 0 && `${[listings && `${listings} ilan`, pending.length - listings && `${pending.length - listings} cevap`].filter(Boolean).join(" ve ")} taslağı onayını bekliyor. `}
                  Satış, stok, kargo ya da kampanyalarınla ilgili ne öğrenmek istersin?
                </p>
              </FromAgent>
            )}
            {messages.map((message, index) =>
              message.from === "seller" ? (
                <SellerMessage key={message.id}>{message.text}</SellerMessage>
              ) : (
                <AgentMessage key={message.id} message={message} week={dateRange(week[0], week[6])}>
                  {/* Only under the newest answer: the list shows the queue as it is now. */}
                  {index === messages.length - 1 && aboutWaiting.test(messages[index - 1]?.text ?? "") && <Waiting drafts={pending} />}
                </AgentMessage>
              ),
            )}
            {shown && <SellerMessage>{shown.text}</SellerMessage>}
            {shown && !shown.failure && <FromAgent><p className="text-body">Yanıt hazırlanıyor… Yaklaşık 20 saniyeyi geçmez.</p></FromAgent>}
            {shown?.failure && (
              <Note tone="warning" icon={AlertIcon}>
                <p>{shown.failure}</p>
                <button type="button" onClick={() => void send(shown.text)} className="-mb-2 min-h-11 font-medium underline underline-offset-2">Yeniden dene</button>
              </Note>
            )}
            <div ref={end} />
          </div>
        )}
      </Screen>
      {history && chats && (
        <ChatsSheet
          chats={chats}
          current={chat?.id}
          sample={shop.sample}
          locked={answering ? asked?.chatId : undefined}
          close={() => setHistory(false)}
          open={open}
          deleted={async (id) => {
            await reload();
            if (id === openId) setChosen(undefined);
          }}
        />
      )}
    </>
  );
}
