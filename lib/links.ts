// Descriptions may hold lines such as "[Play directly on this site](https://...)".
// They become buttons, and the rest stays as plain paragraphs.
const LINE = /^\[(.+?)\]\((https?:\/\/[^\s)]+)\)$/;

export type DescriptionLink = { label: string; url: string };

export function splitDescription(description: string) {
  const links: DescriptionLink[] = [];
  const kept = description
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => {
      const m = LINE.exec(line.trim());
      if (m) links.push({ label: m[1], url: m[2] });
      return !m;
    });
  const paragraphs = kept
    .join("\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    paragraphs,
    links,
    play: links.find((l) => /\/games\/[\w-]+\.html/.test(l.url))?.url ?? null,
    win: links.find((l) => /github\.com\/[^/]+\/[^/]+\/releases\//.test(l.url) && /windows/i.test(l.label))?.url ?? null,
    apk: links.find((l) => l.url.endsWith(".apk"))?.url ?? null,
  };
}
