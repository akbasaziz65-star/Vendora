"use client";

import { createContext, useContext, useMemo, useOptimistic, useTransition } from "react";
import type { ReactNode } from "react";
import * as actions from "@/lib/panel/actions";
import { dayKey } from "@/lib/panel/format";
import type { Alert, Draft, Marketplace, Permission, ShopState, Tone } from "@/lib/panel/types";
import { useWriter } from "./listings/useWriter";

type Change = (state: ShopState) => ShopState;

/**
 * What is stored, plus what is on its way to the server. It lives above the
 * pages, so the menu, the queue and the questions always agree. A change shows
 * at once; if it was not saved it disappears again. Every function tells
 * whether it was saved, and the screens say "done" only then.
 */
function usePanelState(stored: ShopState) {
  const [state, change] = useOptimistic(stored, (last: ShopState, next: Change) => next(last));
  const [, startTransition] = useTransition();

  return useMemo(() => {
    const save = (action: () => Promise<boolean>, next?: Change) =>
      new Promise<boolean>((resolve) => {
        startTransition(async () => {
          if (next) change(next);
          // Offline, or the session is over: nothing was saved.
          resolve(await action().catch(() => false));
        });
      });
    const { drafts, alerts, stores } = state;
    const approved = drafts.filter(({ decision }) => decision === "approved");
    const today = dayKey(state.today);

    return {
      ...state,
      save,
      drafts: drafts.filter(({ decision }) => decision === "pending"),
      approved,
      approvedToday: approved.filter(({ decidedAt }) => decidedAt && dayKey(decidedAt) === today).length,
      decide: (ids: readonly string[], decision: Draft["decision"], tone: Tone) =>
        save(
          () => actions.decideDrafts(ids, decision, tone),
          (last) => ({
            ...last,
            drafts: last.drafts.map((draft) =>
              ids.includes(draft.id)
                ? { ...draft, decision, approvedTone: tone, decidedAt: decision === "pending" ? undefined : last.today }
                : draft,
            ),
          }),
        ),
      edit: (draft: Draft) =>
        save(
          () => actions.editDraft(draft),
          (last) => ({ ...last, drafts: last.drafts.map((other) => (other.id === draft.id ? draft : other)) }),
        ),

      alerts: alerts.filter(({ status }) => status === "open"),
      handled: alerts.filter(({ status }) => status === "handled").length,
      setAlertStatus: (id: string, status: Alert["status"]) =>
        save(
          () => actions.setAlertStatus(id, status),
          (last) => ({ ...last, alerts: last.alerts.map((alert) => (alert.id === id ? { ...alert, status } : alert)) }),
        ),

      stores,
      setPermission: (marketplace: Marketplace, permission: Permission, allowed: boolean) =>
        save(
          () => actions.setPermission(marketplace, permission, allowed),
          (last) => ({
            ...last,
            stores: last.stores.map((store) =>
              store.marketplace === marketplace
                ? { ...store, permissions: { ...store.permissions, [permission]: allowed } }
                : store,
            ),
          }),
        ),
      setConnected: (marketplace: Marketplace, connected: boolean) =>
        save(
          () => actions.setConnected(marketplace, connected),
          (last) => ({
            ...last,
            stores: last.stores.map((store) => (store.marketplace === marketplace ? { ...store, connected } : store)),
          }),
        ),
    };
  }, [change, state]);
}

const PanelContext = createContext<ReturnType<typeof usePanelState> | null>(null);
const WriterContext = createContext<ReturnType<typeof useWriter> | null>(null);

export function PanelProvider({ stored, children }: { stored: ShopState; children: ReactNode }) {
  const panel = usePanelState(stored);
  const writer = useWriter();
  return <PanelContext value={panel}><WriterContext value={writer}>{children}</WriterContext></PanelContext>;
}

export function usePanelWriter() {
  const writer = useContext(WriterContext);
  if (!writer) throw new Error("usePanelWriter needs PanelProvider");
  return writer;
}

export function usePanel() {
  const state = useContext(PanelContext);
  if (!state) throw new Error("usePanel needs PanelProvider");
  return state;
}
