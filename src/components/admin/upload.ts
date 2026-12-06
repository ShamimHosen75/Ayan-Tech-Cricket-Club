"use client";

import { createBrowserSupabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

export type Uploaded = { path: string; width: number; height: number; preview: string };

const MAX_EDGE = 2000;

/**
 * Shrinks a photo so its longest side is at most 2000 px, re-encodes it as
 * WebP (JPEG if the browser can't), and uploads it to the media bucket as the
 * signed-in user. Phone photos of several MB come out at a few hundred KB.
 */
export async function uploadPhoto(file: File, folder: string): Promise<Uploaded> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} isn't an image.`);
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos for upload.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
    ext = "jpg";
  }
  if (!blob) throw new Error(`Couldn't prepare ${file.name}.`);

  const path = `${folder}/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}.${ext}`;
  const supabase = createBrowserSupabase();
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(`Upload failed for ${file.name}: ${error.message}`);
  return { path, width, height, preview: URL.createObjectURL(blob) };
}

/** Removes an uploaded file that was never saved (for example when it is replaced before saving). */
export async function discardUpload(path: string) {
  const supabase = createBrowserSupabase();
  await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}
