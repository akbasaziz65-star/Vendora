import type { ReactNode } from "react";
import { CameraIcon, ChatIcon } from "@/components/marketing/icons";
import { StarIcon } from "@/components/panel/icons";
import { draftTitle } from "@/components/panel/queue/draftRules";
import { cx } from "@/lib/cx";
import { money } from "@/lib/panel/format";
import type { ChatMessage, Draft } from "@/lib/panel/types";
import { useNav } from "~/nav";
import { Button } from "~/ui/kit";

export function SellerMessage({ children }: { children: string }) {
  return (
    <p className="ml-auto max-w-[85%] animate-fade-up rounded-lg rounded-br-sm bg-dark px-4 py-2.5 text-sm wrap-break-word whitespace-pre-line text-white">
      {children}
    </p>
  );
}

/** The star with what the agent says beside it. */
export function FromAgent({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-fade-up items-start gap-2.5">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-card">
        <StarIcon className="size-2.5" />
      </span>
      <div className="min-w-0 flex-1 pt-1 text-sm">{children}</div>
    </div>
  );
}

export function AgentMessage({ message: { text, ranking, after, period, byModel }, week, children }: {
  message: ChatMessage;
  /** The days of a ranking that names none. */
  week: string;
  children?: ReactNode;
}) {
  const nav = useNav();
  return (
    <FromAgent>
      <p className="wrap-break-word whitespace-pre-line">{text}</p>
      {ranking && (
        <Box title="En çok satanlar" aside={period ?? week}>
          {ranking.map(({ name, stock, sold, amount, low }, index) => (
            <li key={name} className="flex items-center gap-2.5 border-t border-line py-2.5">
              <span aria-hidden="true" className={cx("grid size-8 shrink-0 place-items-center rounded-md text-xs font-semibold", index ? "bg-dark text-white" : "bg-accent")}>{index + 1}</span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className="block text-ui font-medium">{name}</span>
                <span className={cx("block text-2xs", low ? "text-danger-ink" : "text-muted")}>
                  {stock === undefined ? "Stok bilinmiyor" : `Stok: ${stock} adet`}{low && " · azaldı"}
                </span>
              </span>
              <span className="shrink-0 text-right leading-snug">
                <span className="block text-ui font-semibold">{money(amount)}</span>
                <span className="block text-2xs text-muted">{sold} adet</span>
              </span>
            </li>
          ))}
        </Box>
      )}
      {after && (
        <>
          <p className="mt-3">{after}</p>
          <Button look="secondary" size="sm" className="mt-2.5" onClick={() => nav.go({ name: "summary" })}>Raporu aç</Button>
        </>
      )}
      {byModel && <p className="mt-2 text-xs text-muted">Yapay zekâ yazdı, sayıları kontrol et.</p>}
      {children}
    </FromAgent>
  );
}

function Box({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <div className="mt-2.5 rounded-lg bg-card px-3.5 pt-2.5 pb-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 pb-2">
        <h2 className="text-ui font-semibold">{title}</h2>
        {aside && <p className="text-2xs text-muted">{aside}</p>}
      </div>
      <ol>{children}</ol>
    </div>
  );
}

/** What waits in the queue right now, the unsure ones first. */
export function Waiting({ drafts }: { drafts: readonly Draft[] }) {
  const nav = useNav();
  if (!drafts.length) return null;
  const first = [...drafts].sort((a, b) => Number(Boolean(b.warning)) - Number(Boolean(a.warning))).slice(0, 3);
  return (
    <>
      <Box title={`Onayını bekleyenler · ${drafts.length}`}>
        {first.map((draft) => {
          const answer = draft.type === "answer";
          const Icon = answer ? ChatIcon : CameraIcon;
          return (
            <li key={draft.id} className="border-t border-line">
              <button type="button" onClick={() => nav.go({ name: "queue", draft: draft.id })} className="press flex w-full items-center gap-2.5 py-2.5 text-left">
                <span aria-hidden="true" className={cx("grid size-8 shrink-0 place-items-center rounded-md", answer ? "bg-dark text-white" : "bg-accent")}><Icon className="size-3.5" /></span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate text-ui font-medium">{draftTitle(draft)}</span>
                  <span className="block text-2xs text-muted">{answer ? draft.customer : "İlan taslağı"} · {draft.warning ? "kontrol et" : "hazır"}</span>
                </span>
              </button>
            </li>
          );
        })}
      </Box>
      <Button look="accent" size="sm" className="mt-2.5 min-h-10! px-4! text-ink" onClick={() => nav.go({ name: "queue" })}>Onay kuyruğuna git</Button>
    </>
  );
}
