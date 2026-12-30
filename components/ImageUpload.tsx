"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";

const BUCKET = "project-images";
const MAX_WIDTH = 1600;
const MAX_INPUT_MB = 15;

// Shrinks big photos in the browser so the site stays fast.
async function shrink(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  const keep = (ext: string) => ({ blob: file as Blob, ext, type: file.type });
  if (file.type === "image/gif") return keep("gif");
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (blob && blob.size < file.size) return { blob, ext: "webp", type: "image/webp" };
  } catch {
    // fall through and upload the original
  }
  return keep(file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg");
}

export default function ImageUpload({ defaultValue, onChange }: { defaultValue?: string | null; onChange?: (url: string) => void }) {
  const [url, setValue] = useState(defaultValue ?? "");
  const setUrl = (v: string) => {
    setValue(v);
    onChange?.(v);
  };
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setMessage({ ok: false, text: "Please choose a PNG, JPG, WEBP or GIF image." });
      return;
    }
    if (file.size > MAX_INPUT_MB * 1024 * 1024) {
      setMessage({ ok: false, text: `That file is over ${MAX_INPUT_MB} MB. Please pick a smaller one.` });
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const { blob, ext, type } = await shrink(file);
      const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: type, cacheControl: "31536000" });
      if (error) throw error;
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      setUrl(data.publicUrl);
      setMessage({
        ok: true,
        text: `Uploaded (${Math.round(blob.size / 1024)} KB). Click "Save changes" to keep it.`,
      });
    } catch (err) {
      setMessage({
        ok: false,
        text: err instanceof Error ? err.message : "Upload failed. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">Cover image</span>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-panel sm:w-52">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="Cover preview" className="h-full w-full object-cover" />
          ) : (
            <span className="px-3 text-center text-xs text-muted">No image yet</span>
          )}
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-4 py-2 text-sm hover:border-accent disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {busy ? "Uploading..." : "Upload image"}
            </button>
            {url && !busy && (
              <button
                type="button"
                onClick={() => {
                  setUrl("");
                  setMessage(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:text-white"
              >
                <X className="h-4 w-4" /> Remove
              </button>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={onPick}
            className="hidden"
            aria-label="Cover image file"
          />

          <input
            name="image_url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="...or paste an image URL"
            className="input"
          />

          {message && (
            <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-red-300"}`}>{message.text}</p>
          )}
          <p className="text-xs text-muted">
            Large images are shrunk automatically (max width {MAX_WIDTH}px). PNG, JPG, WEBP or GIF.
          </p>
        </div>
      </div>
    </div>
  );
}
