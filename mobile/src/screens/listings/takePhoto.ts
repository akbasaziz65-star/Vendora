import { Camera, CameraErrorCode } from "@capacitor/camera";
import { shrinkPhoto } from "@/lib/panel/shrinkPhoto";

/** The longest side the site stores, see shrinkPhoto. */
const side = 1600;

const problems: Partial<Record<string, string>> = {
  [CameraErrorCode.CameraPermissionDenied]: "Kamera izni verilmedi. Telefonunun ayarlarından izin ver ya da galeriden bir fotoğraf seç.",
  [CameraErrorCode.GalleryPermissionDenied]: "Galeri izni verilmedi. Telefonunun ayarlarından izin ver ya da fotoğrafı kamerayla çek.",
  [CameraErrorCode.NoCameraAvailable]: "Bu cihazda kamera bulunamadı. Galeriden bir fotoğraf seç.",
};
const unreadable = "Bu dosya fotoğraf olarak açılamadı. Başka bir fotoğraf seç.";

function wasCancelled(error: unknown) {
  const { code, message } = error as { code?: string; message?: string };
  return (
    code === CameraErrorCode.TakePhotoCancelled ||
    code === CameraErrorCode.ChooseMediaCancelled ||
    // A desktop browser gives no code.
    message === "User cancelled photos app"
  );
}

/**
 * A photo from the camera or the gallery, made small and without the place it
 * was taken. Undefined when the seller changed their mind. In a desktop browser
 * the plugin asks for a file instead.
 */
export async function takePhoto(from: "camera" | "gallery"): Promise<{ photo: Blob } | { problem: string } | undefined> {
  const size = { quality: 90, targetWidth: side, targetHeight: side, correctOrientation: true, webUseInput: true };
  let path: string | undefined;
  try {
    const taken = from === "camera" ? await Camera.takePhoto(size) : (await Camera.chooseFromGallery(size)).results.at(0);
    if (!taken) return undefined;
    path = taken.webPath;
  } catch (error) {
    if (wasCancelled(error)) return undefined;
    return { problem: problems[(error as { code?: string }).code ?? ""] ?? "Fotoğraf alınamadı. Yeniden dene." };
  }
  if (!path) return { problem: unreadable };
  try {
    const file = await (await fetch(path)).blob();
    const photo = await shrinkPhoto(new File([file], "photo", { type: file.type }));
    return photo ? { photo } : { problem: unreadable };
  } catch {
    return { problem: unreadable };
  } finally {
    if (path.startsWith("blob:")) URL.revokeObjectURL(path);
  }
}
