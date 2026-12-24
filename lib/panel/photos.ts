/** What the bucket takes, with the ending of the stored file. */
export const photoTypes: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const largestPhoto = 10 * 1024 * 1024;
