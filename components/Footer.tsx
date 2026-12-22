import Link from "next/link";
import { BrandMark } from "./Icons";
import { contactEmail, luxReleasesUrl, luxRepoUrl, luxSourceUrl } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <BrandMark className="brand-mark" />
          <p>© {new Date().getFullYear()} Starbounded, Canada</p>
        </div>
        <nav aria-label="Site links">
          <Link href="/lux">Features</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/lux/roadmap">Roadmap</Link>
        </nav>
        <nav aria-label="Project links">
          <a href={luxReleasesUrl}>Downloads</a>
          <a href={luxSourceUrl}>GitHub</a>
          <a href={`${luxRepoUrl}/issues`}>Report a bug</a>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </nav>
      </div>
    </footer>
  );
}
