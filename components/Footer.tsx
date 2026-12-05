import { contactEmail, githubOrgUrl } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <span>© {new Date().getFullYear()} Starbounded</span>
        <nav aria-label="Footer">
          <a href="/docs/">Docs</a>
          <a href={githubOrgUrl}>GitHub</a>
          <a href={`mailto:${contactEmail}`}>Email</a>
        </nav>
      </div>
    </footer>
  );
}
