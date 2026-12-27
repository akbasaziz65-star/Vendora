import { useEffect, useRef, useState } from "react";
import { useNav } from "~/nav";
import { Button, Sheet } from "~/ui/kit";

/**
 * Asks before unsaved changes are lost: on the back key, the back arrow and on
 * the bottom bar, whose buttons do not pass through `holdBack`.
 */
export function LeaveGuard({ unsaved }: { unsaved: boolean }) {
  const { back, holdBack } = useNav();
  /** What the seller wanted to do. */
  const [asked, setAsked] = useState<{ go: () => void }>();
  const free = useRef(false);

  useEffect(() => {
    if (!unsaved) return;
    const release = holdBack(() => setAsked({ go: () => { release(); back(); } }));
    const leaving = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>("nav button") : null;
      if (!button || free.current) return;
      event.preventDefault();
      event.stopPropagation();
      setAsked({ go: () => { free.current = true; button.click(); free.current = false; } });
    };
    // Before React hears of the tap.
    document.addEventListener("click", leaving, true);
    return () => {
      release();
      document.removeEventListener("click", leaving, true);
    };
  }, [unsaved, back, holdBack]);

  return (
    <Sheet open={Boolean(asked)} close={() => setAsked(undefined)} title="Değişiklikler kaydedilmedi">
      <p className="text-sm text-body">Kaydetmediğin değişiklikler silinecek. Sayfadan çıkılsın mı?</p>
      <div className="mt-5 grid gap-2">
        <Button wide onClick={() => setAsked(undefined)}>Düzenlemeye dön</Button>
        <Button
          look="danger"
          wide
          onClick={() => {
            setAsked(undefined);
            // After the sheet has given the back key free.
            setTimeout(() => asked?.go());
          }}
        >
          Kaydetmeden çık
        </Button>
      </div>
    </Sheet>
  );
}
