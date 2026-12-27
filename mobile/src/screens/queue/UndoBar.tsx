import { useEffect } from "react";

const shownFor = 10_000;

/** What was just decided, with a way back. Stands where the toasts stand and goes away by itself. */
export function UndoBar({ last, undo, forget }: { last?: { text: string; ids?: readonly string[] }; undo: () => void; forget: () => void }) {
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(forget, shownFor);
    return () => clearTimeout(timer);
    // `forget` is new on every render and must not start the time again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);
  return (
    <div role="status" className="fixed inset-x-5 bottom-[calc(var(--bottom)+100px)] z-header">
      {last && (
        <div className="flex animate-fade-up items-center min-h-14 gap-3 rounded-md bg-ink py-1.5 pr-2 pl-4 text-ui text-white shadow-hero">
          <p className="min-w-0 flex-1 py-1.5">{last.text}</p>
          {last.ids && <button type="button" onClick={undo} className="press min-h-11 shrink-0 px-3 font-medium text-accent">Geri al</button>}
        </div>
      )}
    </div>
  );
}
