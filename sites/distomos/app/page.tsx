import Link from "next/link";
import { LatestBriefing } from "./signal";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import latest from "./latest-episode.json";
import { contextWindowUrl, mondayUrl, riskReportMailto, spotifyUrl, youtubeUrl } from "./site";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="kicker">Engineering studio · ScriptRunner Cloud</p>
            <h1>Port ScriptRunner scripts to Jira Cloud, and test that each port still behaves the same.</h1>
            <p className="lead">
              Distomos builds AI tools and software for small businesses. The current offer is a measured port of
              ScriptRunner for Jira Data Center Groovy scripts to Jira Cloud and Forge.
            </p>
            <p className="dates">
              Connect end of support is January 31, 2027. Atlassian Data Center reaches end of life on March 28, 2029.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/scriptrunner-cloud#risk-report">Send 5 scripts for a free risk report</Link>
              <Link className="text-link" href="/scriptrunner-cloud">Read the method, demo, and prices</Link>
            </div>
          </div>
          <aside className="hero-panel" aria-labelledby="demo-snapshot-title">
            <p className="index" id="demo-snapshot-title">Public demo snapshot</p>
            <p className="price-kicker" id="cloud-run-title">Jira Cloud run · Dec 30, 2026</p>
            <dl className="stat-grid">
              <div><dt>Exact matches</dt><dd>45</dd></div>
              <div><dt>Documented differences</dt><dd>23</dd></div>
              <div><dt>Unexpected results</dt><dd>0</dd></div>
              <div><dt>Errors</dt><dd>0</dd></div>
              <div><dt>Broken ports, 68 cases</dt><dd>4 of 5</dd></div>
              <div><dt>Broken ports, plus 1 case</dt><dd>5 of 5</dd></div>
            </dl>
            <p className="mocked-line">
              Mocked run, same 11 fields and 68 cases: 53 exact matches, 15 documented differences, 0 unexpected results,
              5 of 5 broken ports caught.
            </p>
            <p className="limit-note">
              Both runs used a public Apache-2.0 repository. The Cloud run was on a Jira Cloud developer site.
              Of the 23 Cloud differences, 9 match the mocked demo and 14 come from how Jira Cloud stores some inputs.
              The scripts are small. Forge field values show on the issue view, not in REST or JQL, unless search is
              updated by a separate recompute. <Link href="/scriptrunner-cloud#demo">Full results and limits</Link>
            </p>
          </aside>
        </section>

        <section className="band">
          <div className="shell split">
            <div>
              <p className="index">01 / The problem</p>
              <h2>Data Center Groovy does not run as-is on Cloud.</h2>
            </div>
            <div className="prose">
              <p>
                ScriptRunner on Jira Data Center can run Groovy against the Data Center Java API. Jira Cloud uses a different
                app model. A script that works on Data Center can fail, change behavior, or become unmaintainable after a move
                to Cloud and Forge.
              </p>
              <p>
                Distomos ports those scripts and writes behavior tests that compare the original result with the port.
                Differences are listed. Unexpected mismatches are treated as defects.
              </p>
            </div>
          </div>
        </section>

        <section className="shell section" id="method">
          <p className="index">02 / Method</p>
          <h2>Port the script. Then prove the behavior.</h2>
          <ol className="steps">
            <li>
              <span>01</span>
              <div>
                <h3>Inventory</h3>
                <p>Read each Groovy script, the Jira objects it touches, and the cases that matter in production.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Port</h3>
                <p>Rewrite the script for Jira Cloud and Forge, keeping the original behavior as the target.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Compare</h3>
                <p>Run the same cases against the original and the port. Record exact matches and documented differences.</p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <h3>Report</h3>
                <p>Return the port, the test results, and a plain list of remaining risks.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="band" id="pricing">
          <div className="shell">
            <p className="index">03 / Pricing</p>
            <h2>Fixed scopes. Written results.</h2>
            <div className="price-grid">
              <article>
                <p className="price-kicker">Audit</p>
                <p className="price">$950</p>
                <p>Up to 50 scripts. Inventory, Cloud risk, and a recommended port order.</p>
              </article>
              <article>
                <p className="price-kicker">Starter port</p>
                <p className="price">$3,500</p>
                <p>Up to 5 scripts, with behavior tests for each port.</p>
              </article>
              <article>
                <p className="price-kicker">Standard port</p>
                <p className="price">$6,000</p>
                <p>Up to 10 scripts, with behavior tests for each port, including event-driven recompute so values stay current in search and filters.</p>
              </article>
              <article>
                <p className="price-kicker">11+ scripts</p>
                <p className="price">Custom quote</p>
                <p>More than 10 scripts. Scope and price are set in writing before work starts.</p>
              </article>
            </div>
            <p className="free-offer">
              Free start: send 5 scripts and get a risk report in 5 business days.
              {" "}
              <a href={riskReportMailto}>Email the scripts</a>
              {" · "}
              <Link href="/scriptrunner-cloud#risk-report">Use the intake form</Link>
            </p>
          </div>
        </section>

        <section className="shell section" id="work">
          <p className="index">04 / Other work</p>
          <h2>Existing products stay on the site.</h2>
          <div className="work-grid">
            <article className="work-card">
              <p className="price-kicker">In development</p>
              <h3>Monday Numbers</h3>
              <p>
                A planned Monday email for home-service companies: crew commissions, bonuses, and piece-rate pay, with the
                math shown. It calculates earnings. It does not run payroll or move money. The waitlist is open.
              </p>
              <a className="text-link" href={mondayUrl} target="_blank" rel="noopener noreferrer">Monday Numbers product page</a>
            </article>
            <article className="work-card">
              <p className="price-kicker">Daily briefing</p>
              <h3>The Context Window</h3>
              <p>
                Distomos publishes The Context Window, a daily briefing on what changed in AI and why it matters.
                Audio, video, sources, and transcripts stay on the publication site. The card below is the latest
                episode stored on this site.
              </p>
              <div className="inline-links">
                <a className="text-link" href={contextWindowUrl} target="_blank" rel="noopener noreferrer">Open the publication</a>
                <a className="text-link" href={spotifyUrl} target="_blank" rel="noopener noreferrer">Spotify</a>
                <a className="text-link" href={youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>
              </div>
            </article>
          </div>
          <div className="briefing-wrap">
            <LatestBriefing fallback={latest} feedUrl={`${contextWindowUrl}/static/articles.json`} />
          </div>
        </section>

        <section className="shell section about" id="about">
          <p className="index">05 / About</p>
          <h2>A one-person engineering studio.</h2>
          <div className="prose">
            <p>
              Distomos LLC builds software for small businesses. James does the engineering. Contact is by email at
              {" "}
              <a href="mailto:james@distomostech.com">james@distomostech.com</a>.
            </p>
            <p>
              The studio is in Denver, Colorado. There is no sales call required to start the ScriptRunner risk report.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
