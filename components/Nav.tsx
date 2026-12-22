import Link from "next/link";
import { BrandMark, GitHubMark } from "./Icons";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";
import { luxSourceUrl, mainLinks } from "@/lib/navigation";

export function Nav({ current, tools, themed = true }: {
  /** The href of the link for this page, if the header has one. */
  current?: string;
  tools?: React.ReactNode;
  /** False on the home page, which is always night. */
  themed?: boolean;
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap site-nav">
          <div className="brand">
            <Link className="brand-link" aria-label="Starbounded, home" href="/">
              <BrandMark className="brand-mark" />
              <span className="brand-word">Starbounded</span>
            </Link>
          </div>
          <nav className="desktop-nav" aria-label="Main navigation">
            {mainLinks.map((link) => (
              <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="nav-tools">
            {tools}
            {themed ? <ThemeToggle /> : null}
            <a className="icon-button touch-target nav-github" href={luxSourceUrl} aria-label="LuxEngine on GitHub">
              <GitHubMark />
            </a>
            <MobileNav links={mainLinks} sourceUrl={luxSourceUrl} current={current} />
          </div>
        </div>
      </header>
    </>
  );
}
