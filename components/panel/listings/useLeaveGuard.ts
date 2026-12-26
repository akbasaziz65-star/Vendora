import { useEffect } from "react";

/** Asks before unsaved changes are lost: on closing, reloading and on every link of the page. */
export function useLeaveGuard(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const closing = (event: BeforeUnloadEvent) => event.preventDefault();
    const leaving = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const elsewhere = event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!(link instanceof HTMLAnchorElement) || elsewhere || link.target === "_blank" || link.getAttribute("href")!.startsWith("#")) return;
      if (window.confirm("Kaydetmediğin değişiklikler silinecek. Sayfadan çıkılsın mı?")) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", closing);
    // Before the router hears of the click.
    document.addEventListener("click", leaving, true);
    return () => {
      window.removeEventListener("beforeunload", closing);
      document.removeEventListener("click", leaving, true);
    };
  }, [unsaved]);
}
