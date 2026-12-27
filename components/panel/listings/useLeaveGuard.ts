import { useEffect } from "react";

const confirmLeave = () => window.confirm("Kaydetmediğin değişiklikler silinecek. Sayfadan çıkılsın mı?");

/** A single guard for both edit screens. Do not add dummy entries to browser history. */
export function useLeaveGuard(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const closing = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    const confirm = (event: Event) => {
      if (event.defaultPrevented || confirmLeave()) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const leaving = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const elsewhere = event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!(link instanceof HTMLAnchorElement) || elsewhere || link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.origin !== location.origin || (link.pathname === location.pathname && link.search === location.search)) return;
      confirm(event);
    };
    const signingOut = (event: SubmitEvent) => {
      if (event.target instanceof HTMLFormElement && event.target.hasAttribute("data-sign-out")) confirm(event);
    };
    let current = { url: location.href, state: history.state, index: window.navigation?.currentEntry?.index };
    let restoring = false;
    const traverse = (event: PopStateEvent) => {
      const index = window.navigation?.currentEntry?.index;
      if (restoring && location.href === current.url) {
        restoring = false;
        event.stopImmediatePropagation();
        return;
      }
      const from = new URL(current.url);
      if (from.pathname === location.pathname && from.search === location.search) {
        current = { url: location.href, state: history.state, index };
        return;
      }
      if (confirmLeave()) return;
      // popstate is already at the destination. Keep Next on the editor until the URL is back.
      event.stopImmediatePropagation();
      if (index !== undefined && current.index !== undefined && current.index !== index) {
        restoring = true;
        history.go(current.index - index);
      } else {
        history.pushState(current.state, "", current.url);
      }
    };
    window.addEventListener("beforeunload", closing);
    window.addEventListener("popstate", traverse, true);
    document.addEventListener("submit", signingOut, true);
    document.addEventListener("click", leaving, true);
    return () => {
      window.removeEventListener("beforeunload", closing);
      window.removeEventListener("popstate", traverse, true);
      document.removeEventListener("submit", signingOut, true);
      document.removeEventListener("click", leaving, true);
    };
  }, [unsaved]);
}
