import Link from "next/link";
import { BrandMark } from "./Icons";
import { contactEmail, githubOrgUrl, luxReleasesUrl, luxRepoUrl } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <BrandMark className="brand-mark" />
          <p>
            Starbounded, an independent software studio in Canada.
            <br />© {new Date().getFullYear()} Starbounded
          </p>
        </div>
        <nav aria-label="Studio links">
          <Link href="/#work">Work</Link>
          <Link href="/#studio">Studio</Link>
          <a href={githubOrgUrl}>GitHub</a>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </nav>
        <nav aria-label="LuxEngine links">
          <Link href="/lux">LuxEngine</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/lux/roadmap">Roadmap</Link>
          <a href={luxReleasesUrl}>Downloads</a>
          <a href={`${luxRepoUrl}/issues`}>Report a bug</a>
        </nav>
      </div>
    </footer>
  );
}
