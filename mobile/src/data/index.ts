import type { Api } from "./contract";

export type { Api, AuthOutcome, Seller, Shop } from "./contract";

/** `?demo` shows the shop of the design. Only the development server knows it, a build leaves it out. */
export const api: Api =
  import.meta.env.DEV && new URLSearchParams(location.search).has("demo")
    ? (await import("./mock")).mock
    : (await import("./supabase")).supabaseApi;
