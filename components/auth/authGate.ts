import { use } from "react";
import type { AuthPageName } from "./authPages";

/* A door between the router and the stage.

   Next.js changes pages inside a transition. As long as the new page suspends,
   React keeps the old one on the screen, address included. The stage closes the
   door when somebody asks for the other page and opens it once the old form is
   out of sight. So a form is never replaced in front of the reader, and there is
   no copy or picture of it: until then it simply is the old form.

   Without the stage (first load, reduced motion, no script) it never closes. */

type Gate = { page: AuthPageName; promise: Promise<void>; open(): void };
let gate: Gate | undefined;

export function closeGate(page: AuthPageName) {
  if (gate?.page === page) return;
  openGate();
  let open!: () => void;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  gate = { page, promise, open };
}

export function openGate() {
  const closed = gate;
  gate = undefined;
  closed?.open();
}

/** Called by a page while it renders, see AuthPage. */
export function useGate(page: AuthPageName) {
  if (gate?.page === page) use(gate.promise);
}
