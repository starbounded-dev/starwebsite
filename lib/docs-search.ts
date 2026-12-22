import type { DocsSection } from "./docs";

export type Hit = DocsSection & { snippet: string };

/** Every word has to appear in a section; headings and titles rank first. */
export function searchDocs(sections: readonly DocsSection[], query: string, limit = 8): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return sections
    .map((section) => {
      const heading = section.heading.toLowerCase();
      const title = section.title.toLowerCase();
      const text = section.text.toLowerCase();
      let score = 0;
      for (const word of words) {
        const s =
          (heading.startsWith(word) ? 12 : heading.includes(word) ? 8 : 0) +
          (title.includes(word) ? 3 : 0) +
          Math.min(3, text.split(word).length - 1);
        if (s === 0) return null;
        score += s;
      }
      const found = Math.max(0, Math.min(...words.map((w) => text.indexOf(w)).filter((i) => i >= 0), text.length));
      const from = found < 50 || found === text.length ? 0 : section.text.lastIndexOf(" ", found - 30) + 1;
      const snippet = `${from ? "…" : ""}${section.text.slice(from, from + 130)}${section.text.length > from + 130 ? "…" : ""}`;
      return { score, hit: { ...section, snippet } };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.hit);
}
