import Link from "next/link";
import { inquiryEmail, inquiryHref } from "./site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Link className="wordmark" href="/" aria-label="Distomos home">
            <i>D</i>
            <span>DISTOMOS</span>
          </Link>
          <p>Distomos ports ScriptRunner for Jira Data Center scripts to Jira Cloud for Jira admins and Atlassian partners, and tests each port against the original. Distomos is independent of Atlassian and Adaptavist.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/scriptrunner-cloud">ScriptRunner ports</Link>
          <Link href="/business">Contact</Link>
          <a href={inquiryHref}>{inquiryEmail}</a>
        </nav>
      </div>
      <div className="shell footer-bottom">
        <span>© 2026 Distomos LLC</span>
        <span>Denver, Colorado</span>
      </div>
    </footer>
  );
}
