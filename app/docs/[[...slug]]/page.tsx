import type { Metadata } from "next";
import Link from "next/link";
import { DocsMenu } from "@/components/DocsMenu";
import { DocsSearch } from "@/components/DocsSearch";
import { CodeCopy } from "@/components/CodeCopy";
import { DocsToc } from "@/components/DocsToc";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { renderDoc } from "@/lib/docs";
import { docsHref, docsNav, docsPages } from "@/lib/docs-nav";
import { luxMetadata } from "@/lib/metadata";

export const dynamicParams = false;

type Props = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return docsPages.map(({ slug }) => ({ slug: slug ? [slug] : [] }));
}

const slugOf = async (params: Props["params"]) => (await params).slug?.join("/") ?? "";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = await renderDoc(await slugOf(params));
  const title = doc.page.slug ? `${doc.title} · LuxEngine docs` : "LuxEngine docs";
  return luxMetadata(title, doc.description, docsHref(doc.page.slug));
}

export default async function DocsPage({ params }: Props) {
  const slug = await slugOf(params);
  const doc = await renderDoc(slug);
  const at = docsPages.findIndex((page) => page.slug === slug);
  const previous = docsPages[at - 1];
  const next = docsPages[at + 1];

  // The welcome page lists every guide between its introduction and the rest.
  const split = slug === "" ? doc.html.indexOf("<h2") : doc.html.length;
  const intro = doc.html.slice(0, split);
  const rest = doc.html.slice(split);

  return (
    <div data-product="lux">
      <Nav section="lux" current="/docs" tools={<DocsSearch />} />
      <div className="wrap docs">
        <DocsMenu current={slug} />
        <main id="main-content" className="docs-main">
          <article className="doc" dangerouslySetInnerHTML={{ __html: intro }} />
          {slug === "" ? (
            <div className="docs-index">
              {docsNav.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <h2>{group.label}</h2>
                  <ul role="list">
                    {group.pages.filter((page) => page.slug).map((page) => (
                      <li key={page.slug}>
                        <Link href={docsHref(page.slug)}>{page.label}</Link>
                        <p>{page.about}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : null}
          {rest ? <article className="doc" dangerouslySetInnerHTML={{ __html: rest }} /> : null}
          <CodeCopy key={slug} />
          <nav className="docs-turn" aria-label="Previous and next page">
            {previous ? <Link href={docsHref(previous.slug)} rel="prev"><span>Previous</span>{previous.label}</Link> : <span />}
            {next ? <Link href={docsHref(next.slug)} rel="next"><span>Next</span>{next.label}</Link> : null}
          </nav>
          <a className="text-link docs-edit" href={`https://github.com/starbounded-dev/starwebsite/edit/dev/documentation/docs/${slug || "index"}.md`}>
            Edit this page on GitHub <Arrow diagonal />
          </a>
        </main>
        <DocsToc key={slug} headings={doc.headings} />
      </div>
      <Footer />
    </div>
  );
}
