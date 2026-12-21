import { readFileSync } from "node:fs";
import path from "node:path";
import { Marked, type Token, type Tokens } from "marked";
import { highlight } from "./highlight";
import { docsNav, docsPages, type DocsPage } from "./docs-nav";

/**
 * Turns documentation/docs/*.md into pages at build time. Links stay relative
 * in the Markdown so they also work on GitHub. A link to a page, heading or
 * image that doesn't exist throws, which fails the build.
 */
export type Heading = { id: string; text: string; depth: number };
export type DocsSection = { page: string; title: string; heading: string; id: string; text: string };
export type RenderedDoc = {
  page: DocsPage;
  title: string;
  description: string;
  html: string;
  headings: Heading[];
  sections: DocsSection[];
};

const root = path.join(process.cwd(), "documentation/docs");
const read = (slug: string) =>
  readFileSync(path.join(root, `${slug || "index"}.md`), "utf8").replace(/\r\n/g, "\n");

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Same slugs MkDocs produced, so existing deep links keep working. */
export function slugify(text: string, used: Set<string>) {
  const base = text
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "-");
  let slug = base;
  for (let n = 1; used.has(slug); n++) slug = `${base}_${n}`;
  used.add(slug);
  return slug;
}

function plain(tokens: Token[] | undefined): string {
  return (tokens ?? [])
    .map((token) => {
      if (token.type === "table") {
        const table = token as Tokens.Table;
        return [table.header, ...table.rows].map((row) => row.map((c) => plain(c.tokens)).join(" ")).join(" ");
      }
      if (token.type === "list") return (token as Tokens.List).items.map((i) => plain(i.tokens)).join(" ");
      if (token.type === "image" || token.type === "html") return "";
      if ("tokens" in token && token.tokens) return plain(token.tokens);
      return "text" in token ? String(token.text) : " ";
    })
    .join("");
}

/** `!!! note "Title"` with an indented body, as MkDocs writes it. */
const admonition = {
  name: "admonition",
  level: "block" as const,
  start: (src: string) => src.match(/^!!! /m)?.index,
  tokenizer(this: { lexer: { blockTokens(src: string, tokens: Token[]): Token[] } }, src: string) {
    const match = /^!!! (\w+)(?: "([^"]*)")?\n((?:(?: {4}.*)?(?:\n|$))+)/.exec(src);
    if (!match) return undefined;
    const body = match[3].replace(/^ {4}/gm, "").trim();
    return {
      type: "admonition",
      raw: match[0],
      title: match[2] ?? match[1],
      tokens: this.lexer.blockTokens(body, []),
    };
  },
  renderer(this: { parser: { parse(tokens: Token[]): string } }, token: Tokens.Generic) {
    return `<aside class="doc-note"><p class="doc-note-title">${escapeHtml(token.title)}</p>${this.parser.parse(token.tokens ?? [])}</aside>`;
  },
};

const lexer = () => new Marked({ extensions: [admonition as never] });

function headingsOf(slug: string): Heading[] {
  const used = new Set<string>();
  return lexer()
    .lexer(read(slug))
    .filter((t): t is Tokens.Heading => t.type === "heading")
    .map((t) => {
      const text = plain(t.tokens);
      return { id: slugify(text, used), text, depth: t.depth };
    });
}

export function resolveLink(from: string, href: string) {
  const site = href.match(/^https:\/\/(?:www\.)?starbounded\.com(\/.*)?$/);
  if (site) return { href: site[1] ?? "/", external: false };
  if (/^[a-z]+:/i.test(href)) return { href, external: true };
  const match = /^(?:([a-z-]+)\.md)?(?:#(.+))?$/.exec(href);
  if (!match) throw new Error(`documentation/docs/${from || "index"}.md: can't resolve the link "${href}"`);
  const target = match[1] === undefined ? from : match[1] === "index" ? "" : match[1];
  if (!docsPages.some((page) => page.slug === target))
    throw new Error(`documentation/docs/${from || "index"}.md links to a page that isn't in lib/docs-nav.ts: "${href}"`);
  if (match[2] && !headingsOf(target).some((h) => h.id === match[2]))
    throw new Error(`documentation/docs/${from || "index"}.md links to a heading that doesn't exist: "${href}"`);
  const url = target ? `/docs/${target}` : "/docs";
  return { href: match[2] ? `${match[1] === undefined ? "" : url}#${match[2]}` : url, external: false };
}

export async function renderDoc(slug: string): Promise<RenderedDoc> {
  const page = docsPages.find((p) => p.slug === slug);
  if (!page) throw new Error(`No docs page called "${slug}"`);
  const used = new Set<string>();
  const headings: Heading[] = [];
  const marked = lexer();
  const tokens = marked.lexer(read(slug));

  const sections: DocsSection[] = [];
  const title = plain((tokens.find((t) => t.type === "heading") as Tokens.Heading).tokens);
  const sectionIds = new Set<string>();
  for (const token of tokens) {
    if (token.type === "heading") {
      const heading = plain(token.tokens);
      const id = slugify(heading, sectionIds);
      sections.push({ page: slug, title, heading, id: token.depth === 1 ? "" : id, text: "" });
    } else if (sections.length) {
      sections[sections.length - 1].text += ` ${plain([token])}`;
    }
  }
  for (const section of sections) section.text = section.text.replace(/\s+/g, " ").trim();

  // Code is highlighted first because the renderer itself is synchronous.
  const code = new Map<Token, string>();
  const jobs: Promise<void>[] = [];
  marked.walkTokens(tokens, (token) => {
    if (token.type === "code")
      jobs.push(highlight(token.text, token.lang || undefined).then((html) => void code.set(token, html)));
  });
  await Promise.all(jobs);

  let eager = true;
  marked.use({
    renderer: {
      heading(token) {
        const text = plain(token.tokens);
        const id = slugify(text, used);
        headings.push({ id, text, depth: token.depth });
        const inner = this.parser.parseInline(token.tokens);
        if (token.depth === 1) return `<h1 id="${id}">${inner}</h1>`;
        return `<h${token.depth} id="${id}">${inner}<a class="doc-anchor" href="#${id}" aria-label="Link to this section">#</a></h${token.depth}>`;
      },
      link({ href, tokens: inner }) {
        const link = resolveLink(slug, href);
        return `<a href="${escapeHtml(link.href)}">${this.parser.parseInline(inner)}</a>`;
      },
      image({ href, text }) {
        const name = /^assets\/images\/([\w-]+\.webp)$/.exec(href)?.[1];
        if (!name) throw new Error(`documentation/docs/${slug || "index"}.md: unknown image "${href}"`);
        readFileSync(path.join(process.cwd(), "public/images", name));
        const loading = eager ? "" : ' loading="lazy"';
        eager = false;
        const src = (w: number) => `/_next/image?url=${encodeURIComponent(`/images/${name}`)}&amp;w=${w}&amp;q=75`;
        return `<a class="doc-image" href="/images/${name}"><img src="${src(1920)}" srcset="${[640, 1080, 1920].map((w) => `${src(w)} ${w}w`).join(", ")}" sizes="(max-width: 900px) calc(100vw - 40px), 720px" alt="${escapeHtml(text)}" width="3839" height="2088"${loading}></a>`;
      },
      code(token) {
        return `<div class="doc-code" data-code>${code.get(token)}</div>`;
      },
      table(token) {
        const cell = (c: Tokens.TableCell, tag: string) =>
          `<${tag}${tag === "th" ? ' scope="col"' : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const row = (cells: Tokens.TableCell[], tag: string) => `<tr>${cells.map((c) => cell(c, tag)).join("")}</tr>`;
        return `<div class="doc-table" tabindex="0" role="region" aria-label="Table"><table><thead>${row(token.header, "th")}</thead><tbody>${token.rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`;
      },
    },
  });

  const lead = tokens.find((t) => t.type === "paragraph");
  return {
    page,
    title,
    description: plain(lead ? [lead] : []).replace(/\s+/g, " ").slice(0, 200),
    html: marked.parser(tokens),
    headings: headings.filter((h) => h.depth === 2 || h.depth === 3),
    sections,
  };
}

export async function searchIndex() {
  const docs = await Promise.all(docsPages.map((page) => renderDoc(page.slug)));
  return docs.flatMap((doc) => doc.sections);
}

export { docsNav, docsPages };
