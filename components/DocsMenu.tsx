import Link from "next/link";
import { docsHref, docsNav, docsPages } from "@/lib/docs-nav";

function Pages({ current }: { current: string }) {
  return docsNav.map((group) => (
    <div key={group.label} className="docs-group">
      <p>{group.label}</p>
      <ul role="list">
        {group.pages.map((page) => (
          <li key={page.slug}>
            <Link href={docsHref(page.slug)} aria-current={page.slug === current ? "page" : undefined}>
              {page.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** A sidebar on wide screens and a disclosure above the page on small ones. */
export function DocsMenu({ current }: { current: string }) {
  return (
    <>
      <nav className="docs-side" aria-label="Docs pages">
        <Pages current={current} />
      </nav>
      <details className="docs-drop" key={current}>
        <summary>
          <span>All docs pages</span>
          {docsPages.find((page) => page.slug === current)?.label}
        </summary>
        <nav aria-label="All docs pages">
          <Pages current={current} />
        </nav>
      </details>
    </>
  );
}
