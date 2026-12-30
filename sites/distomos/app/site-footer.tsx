import Link from "next/link";
import { contextWindowUrl, inquiryEmail, inquiryHref, mondayUrl, spotifyUrl, youtubeUrl } from "./site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Link className="wordmark" href="/" aria-label="Distomos home">
            <i>D</i>
            <span>DISTOMOS</span>
          </Link>
          <p>Distomos is an engineering studio for small businesses. It ports ScriptRunner scripts to Jira Cloud and tests that they behave the same.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/scriptrunner-cloud">ScriptRunner Cloud</Link>
          <a href={mondayUrl} target="_blank" rel="noopener noreferrer">Monday Numbers</a>
          <a href={contextWindowUrl} target="_blank" rel="noopener noreferrer">The Context Window</a>
          <a href={spotifyUrl} target="_blank" rel="noopener noreferrer">Spotify</a>
          <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>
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
