import { createHighlighter, type Highlighter } from "shiki";

const languages = ["bash", "powershell", "csharp", "yaml", "json", "cpp"];
let highlighter: Promise<Highlighter> | undefined;

/** Highlights at build time. Code blocks are dark in both themes. */
export async function highlight(code: string, lang?: string) {
  highlighter ??= createHighlighter({ themes: ["night-owl"], langs: languages });
  return (await highlighter).codeToHtml(code, {
    lang: lang && languages.includes(lang) ? lang : "text",
    theme: "night-owl",
    // The page makes the block focusable itself where it needs to scroll.
    tabindex: false,
  });
}
