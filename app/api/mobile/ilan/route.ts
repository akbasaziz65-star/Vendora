import { writeListing } from "@/lib/panel/agent";
import { handle, preflight } from "@/lib/panel/mobileRoute";

export const runtime = "nodejs";
/** Longer than the most patient question in lib/ai/openrouter.ts, like the page of the listings. */
export const maxDuration = 100;

export const OPTIONS = preflight;

/** The agent writes a draft from the photo of a product. */
export const POST = (request: Request) =>
  handle(request, async (db, { productId }) => ({ result: await writeListing(db, productId as string) }));
