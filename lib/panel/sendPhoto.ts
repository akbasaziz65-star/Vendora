import { startPhoto } from "./actions";

/** Straight to the storage, so a large photo does not pass through the site. Answers where it is. */
export async function sendPhoto(photo: Blob): Promise<string | undefined> {
  const target = await startPhoto(photo.type, photo.size);
  if (!target) return undefined;
  const { ok } = await fetch(target.url, { method: "PUT", body: photo, headers: { "content-type": photo.type } });
  return ok ? target.path : undefined;
}
