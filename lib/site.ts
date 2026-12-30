export const SITE_URL = "https://www.filemon-portofolio.my.id";

// Project covers are WebP, which some link previews cannot read. The image optimizer
// sends JPEG to visitors that do not ask for WebP.
export function previewImage(url: string) {
  const src = url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) : url;
  return `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;
}
