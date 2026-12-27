import { useState } from "react";
import { ChatIcon, PlusIcon } from "@/components/marketing/icons";
import { failedText } from "@/components/panel/names";
import { cx } from "@/lib/cx";
import type { Chat } from "@/lib/panel/types";
import { api } from "~/data";
import { Button, Sheet, useToast } from "~/ui/kit";

/** Earlier chats: open one, delete one or begin a new one. */
export function ChatsSheet({ chats, current, sample, locked, close, open, deleted }: {
  chats: readonly Chat[];
  current?: string;
  sample: boolean;
  /** A chat that waits for an answer cannot be deleted. */
  locked?: string;
  close: () => void;
  open: (id?: string) => void;
  deleted: (id: string) => Promise<void>;
}) {
  const toast = useToast();
  const [asking, setAsking] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function remove(id: string) {
    setBusy(true);
    const done = await api.deleteChat(id);
    await deleted(id);
    setBusy(false);
    setAsking(undefined);
    toast(done ? "Sohbet silindi." : failedText);
  }

  return (
    <Sheet open close={close} title="Sohbetler">
      <Button wide icon={PlusIcon} onClick={() => open()}>Yeni sohbet</Button>
      {([["Bugün", true], ["Daha önce", false]] as const).map(([label, today]) => {
        const group = chats.filter((chat) => chat.today === today);
        return group.length > 0 && (
          <section key={label} className="mt-5">
            <h3 className="mb-2 text-xs text-muted">{label}</h3>
            <ul className="overflow-clip rounded-lg bg-card">
              {group.map(({ id, title }) => (
                <li key={id} className="border-t border-line first:border-t-0">
                  {asking === id ? (
                    <div className="px-4 py-3">
                      <p className="text-sm font-medium wrap-break-word">“{title}” geri getirilemez. Silinsin mi?</p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <Button size="sm" look="secondary" disabled={busy} onClick={() => setAsking(undefined)}>Vazgeç</Button>
                        <Button size="sm" look="danger" busy={busy} onClick={() => void remove(id)}>{busy ? "Siliniyor…" : "Evet, sil"}</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <button type="button" aria-current={id === current || undefined} onClick={() => open(id)} className={cx("flex min-h-13 min-w-0 flex-1 items-center gap-3 pl-4 text-left text-ui", id === current && "font-semibold")}>
                        <ChatIcon className="size-4" />
                        <span className="truncate">{title}</span>
                      </button>
                      <button type="button" aria-label={`Sil: ${title}`} disabled={busy || id === locked} onClick={() => setAsking(id)} className="press min-h-13 px-4 text-xs text-danger-ink disabled:opacity-50">Sil</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {!chats.length && <p className="mt-5 text-center text-ui text-muted">Henüz sohbet yok</p>}
      <div className="mt-5 rounded-lg bg-accent-soft p-4 text-xs">
        <h3 className="font-semibold">Yanıtlar nereden geliyor?</h3>
        <p className="mt-1 text-body">
          {sample && "Mağazandaki veriler örnek, yanıtlar da onları anlatır. "}
          Sipariş, satış, stok, kargo, uyarı, paket hakkı ve kampanya önerisi soruları panelindeki verilerden yanıtlanır.
          Diğer sorular satış toplamların ve ürün bilgilerinle birlikte dış bir yapay zekâ hizmetine gider.
        </p>
      </div>
    </Sheet>
  );
}
