import "server-only";

/* The only place that reads the key. "server-only" stops the build when a
   browser file imports this one, so the key cannot end up in the page. Names
   and meaning: .env.example. */

const key = process.env.OPENROUTER_API_KEY?.trim();
const photoModel = process.env.OPENROUTER_PHOTO_MODEL?.trim();

/** Free models only: a typing error must not start to cost money. */
const isFree = (model: string) => /^[a-z0-9][\w.-]*\/[\w.-]+:free$/i.test(model);

export const photoWriter = key && photoModel && isFree(photoModel) ? { key, model: photoModel } : undefined;
