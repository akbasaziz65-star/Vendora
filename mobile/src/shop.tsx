import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { ShopState, Usage } from "@/lib/panel/types";
import { api, type Seller, type Shop } from "./data";

/** Like the panel, every screen shares these. */
type Shared = {
  seller: Seller;
  shop: Shop;
  state: ShopState;
  usage: Usage;
  /** Reads everything again. Call it after every write, also after a failed one. */
  reload: () => Promise<void>;
};
const ShopContext = createContext<Shared | null>(null);

export function useShop() {
  const shared = useContext(ShopContext);
  if (!shared) throw new Error("useShop needs <ShopProvider>.");
  return shared;
}

async function readAll() {
  const [seller, shop, state, usage] = await Promise.all([api.seller(), api.shop(), api.shopState(), api.usage()]);
  return { seller, shop, state, usage };
}

export function ShopProvider({
  waiting,
  failed,
  children,
}: {
  waiting: ReactNode;
  failed: (retry: () => void) => ReactNode;
  children: ReactNode;
}) {
  const { data, error, reload } = useLoad(readAll);
  if (data) return <ShopContext value={{ ...data, reload }}>{children}</ShopContext>;
  return error ? failed(() => void reload()) : waiting;
}

/**
 * Reads once, and again with `reload`. While it reads again the old answer
 * stays. `read` is taken from the first render.
 */
export function useLoad<Data>(read: () => Promise<Data>) {
  const first = useRef(read);
  const [state, setState] = useState<{ data?: Data; error?: boolean; loading: boolean }>({ loading: true });
  const turn = useRef(0);

  const load = useCallback(async () => {
    const mine = ++turn.current;
    try {
      const data = await first.current();
      if (mine === turn.current) setState({ data, loading: false });
    } catch {
      if (mine === turn.current) setState((now) => ({ data: now.data, error: true, loading: false }));
    }
  }, []);
  const reload = useCallback(async () => {
    setState((now) => ({ data: now.data, loading: true }));
    await load();
  }, [load]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, reload };
}
