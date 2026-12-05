// ── QUESTION IMAGE ────────────────────────────────────────────────────────────
// Diagrams are part of a question, so they are uploaded to the `quiz-images`
// bucket (see supabase/migrations/0009_quiz_images_storage.sql) and the public
// URL is saved on the question. Files are shrunk in the browser first (longest
// side 1100px, JPEG) so a photographed diagram is a couple of hundred kB rather
// than several megabytes.

import { supabase, supabaseReady } from "@/lib/supabase";

const BUCKET = "quiz-images";
const MAX_EDGE = 1100;
const QUALITY = 0.82;

async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") return file;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Could not open that image."));
    element.src = dataUrl;
  });

  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve) =>
    canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", QUALITY),
  );
}

/** Upload a question diagram and return its public URL. */
export async function uploadQuestionImage(file: File): Promise<string> {
  if (!supabaseReady) throw new Error("Supabase is not configured, so images cannot be uploaded.");
  if (!file.type.startsWith("image/")) {
    throw new Error("That file is not an image. Use a PNG, JPEG, WebP or SVG.");
  }

  const blob = await shrink(file);
  const extension = blob.type === "image/svg+xml" ? "svg" : blob.type === "image/gif" ? "gif" : "jpg";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: blob.type || "image/jpeg",
    upsert: false,
  });
  if (error) {
    if (/bucket/i.test(error.message)) {
      throw new Error("The quiz-images storage bucket is missing — run 0009_quiz_images_storage.sql.");
    }
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
