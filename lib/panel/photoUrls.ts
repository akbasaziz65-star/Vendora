import "server-only";
import type { Database } from "./reads";

/* The bucket is private: every address works for an hour and only for its file.
   A new one on every render made the browser load all photos again after each
   small change, so an address is given out again for its first half hour. */

const lifetime = 60 * 60;
const reuse = 30 * 60_000;
/** Addresses kept in the memory of one server, for all sellers together. */
const most = 5000;
const given = new Map<string, { url: string; until: number }>();

/**
 * Addresses of the photos in the folder of this seller, by path. `userId` comes
 * from the checked session: a path in another folder never gets an address, not
 * even one that is already known here.
 */
export async function photoUrls(db: Database, userId: string, paths: readonly string[]) {
  const now = Date.now();
  const urls = new Map<string, string>();
  const missing: string[] = [];
  for (const path of paths) {
    if (!path.startsWith(`${userId}/`)) continue;
    const last = given.get(path);
    if (last && last.until > now) urls.set(path, last.url);
    else missing.push(path);
  }
  if (!missing.length) return urls;

  const { data } = await db.storage.from("product-photos").createSignedUrls(missing, lifetime);
  for (const { path, signedUrl } of data ?? []) {
    if (!path || !signedUrl) continue;
    urls.set(path, signedUrl);
    // Deleted first, so the map stays in the order of age.
    given.delete(path);
    given.set(path, { url: signedUrl, until: now + reuse });
  }
  for (const path of given.keys()) {
    if (given.size <= most) break;
    given.delete(path);
  }
  return urls;
}
