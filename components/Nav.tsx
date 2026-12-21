import Image from "next/image";
import Link from "next/link";
import { BrandMark, GitHubMark } from "./Icons";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";
import { githubOrgUrl, linksFor, luxSourceUrl, type Section } from "@/lib/navigation";

/**
 * On LuxEngine pages the header becomes the engine's: its own logo and links,
 * with the Starbounded mark in front as the way back to the studio.
 */
export function Nav({ section = "studio", current, tools }: {
  section?: Section;
  /** The href of the link for this page, if the header has one. */
  current?: string;
  tools?: React.ReactNode;
}) {
  const links = linksFor(section);
  const lux = section === "lux";
  const sourceUrl = lux ? luxSourceUrl : githubOrgUrl;
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap site-nav">
          <div className="brand">
            <Link className="brand-link" aria-label="Starbounded home" href="/">
              <BrandMark className="brand-mark" />
              <span className="brand-word" data-short={lux || undefined}>Starbounded</span>
            </Link>
            {lux ? (
              <Link className="brand-product" href="/lux" aria-label="LuxEngine overview">
                <Image src="/luxengine-logo.png" alt="" width={56} height={56} />
                <span>LuxEngine</span>
              </Link>
            ) : null}
          </div>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="nav-tools">
            {tools}
            <ThemeToggle />
            <a className="icon-button touch-target nav-github" href={sourceUrl} aria-label={lux ? "LuxEngine on GitHub" : "Starbounded on GitHub"}>
              <GitHubMark />
            </a>
            <MobileNav links={links} sourceUrl={sourceUrl} current={current} />
          </div>
        </div>
      </header>
    </>
  );
}
