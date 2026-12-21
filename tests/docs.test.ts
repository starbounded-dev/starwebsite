import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { docsPages, renderDoc, resolveLink, searchIndex, slugify } from "../lib/docs";
import { searchDocs } from "../lib/docs-search";

test("every Markdown file is in the sidebar, and every page renders with working links", async () => {
  const files = readdirSync("documentation/docs").filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
  assert.deepEqual(files.sort(), docsPages.map((page) => page.slug || "index").sort());
  for (const { slug } of docsPages) {
    const doc = await renderDoc(slug);
    assert.equal(doc.html.match(/<h1/g)?.length, 1, slug);
    assert.doesNotMatch(doc.html, /^!!!|href="[\w-]+\.md/m, slug);
  }
});

test("links resolve to site paths, and broken pages or headings throw", () => {
  assert.equal(resolveLink("editor", "audio.md#make-a-sound").href, "/docs/audio#make-a-sound");
  assert.equal(resolveLink("editor", "index.md").href, "/docs");
  assert.equal(resolveLink("editor", "https://www.starbounded.com/lux/roadmap").href, "/lux/roadmap");
  assert.throws(() => resolveLink("editor", "nope.md"), /isn't in/);
  assert.throws(() => resolveLink("editor", "audio.md#nope"), /heading that doesn't exist/);
  assert.throws(() => resolveLink("editor", "../secret.txt"), /can't resolve/);
});

test("heading slugs match the ones MkDocs used", () => {
  const used = new Set<string>();
  assert.equal(slugify("Edit, Play and Simulate", used), "edit-play-and-simulate");
  assert.equal(slugify("What's missing", used), "whats-missing");
  assert.equal(slugify("What's missing", used), "whats-missing_1");
});

test("search needs every word and ranks headings first", async () => {
  const index = await searchIndex();
  assert.equal(searchDocs(index, "hot reload")[0].heading, "Hot reload");
  assert.equal(searchDocs(index, "linux")[0].page, "getting-started");
  assert.deepEqual(searchDocs(index, "reload zzzz"), []);
  assert.deepEqual(searchDocs(index, "  "), []);
});
