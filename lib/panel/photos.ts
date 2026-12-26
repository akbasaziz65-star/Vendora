/** What the bucket takes, with the ending of the stored file. */
export const photoTypes: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const largestPhoto = 10 * 1024 * 1024;
/** For the `accept` of a file field. */
export const photoFiles = Object.keys(photoTypes).join();
export const isPhoto = ({ type, size }: Blob) => Object.hasOwn(photoTypes, type) && size > 0 && size <= largestPhoto;
