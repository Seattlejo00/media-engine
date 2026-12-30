import Link from "next/link";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { noCodeMailto, riskReportMailto, sourceRepoUrl } from "./site";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="kicker">For Jira admins and Atlassian partners</p>
            <h1>Port your ScriptRunner scripts to Jira Cloud and test that they still work the same way.</h1>
            <p className="lead">
              I rewrite ScriptRunner for Jira Data Center Groovy scripts for Jira Cloud, then run the same test cases
              against the original and the port and report every difference.
            </p>
            <p className="dates">Atlassian Data Center reaches end of life on March 28, 2029.</p>
            <div className="hero-actions">
              <Link className="button" href="/scriptrunner-cloud#risk-report">Send 5 scripts</Link>
              <Link className="text-link" href="/scriptrunner-cloud#example">See a worked example</Link>
            </div>
          </div>
          <aside className="hero-panel" aria-labelledby="demo-snapshot-title">
            <p className="index" id="demo-snapshot-title">Tested on Jira Cloud · Dec 30, 2026</p>
            <p className="outcome">
              <strong>45</strong> of 68 exact, <strong>23</strong> documented differences,
              {" "}
              <strong>0</strong> unexpected
            </p>
            <p className="panel-lead">
              11 scripted fields from a
              {" "}
              <a href={sourceRepoUrl}>public Apache-2.0 repository</a>, ported to Forge and checked with 68 test
              cases on a Jira Cloud developer site. The original Groovy ran unmodified against a mocked Data Center
              API, not a live Data Center instance. No case produced an unexpected result.
            </p>
            <p className="panel-note">
              An exact match means the port returned the same value as the original Groovy. A documented difference
              has a known cause that is written down with the result. 14 of the 23 come from how Jira Cloud stores
              inputs: datetime fields keep only minutes, and timestamps can&apos;t be backdated.
            </p>
            <p className="panel-caption">
              I also ran 5 deliberately broken ports. The 68 cases caught 4 of 5, and one extra case (an issue with
              102 transitions) caught the fifth.
            </p>
            <p className="limit-note">
              The scripts are small. Forge field values show on the issue view but not in REST or JQL, unless a separate recompute updates search.
              {" "}
              <Link href="/scriptrunner-cloud#demo">Full results and limits</Link>
            </p>
          </aside>
        </section>

        <section className="band">
          <div className="shell split">
            <div>
              <p className="index">01 / The problem</p>
              <h2>Data Center Groovy doesn&apos;t run as-is on Cloud.</h2>
            </div>
            <div className="prose">
              <p>
                ScriptRunner on Jira Data Center runs Groovy against the Data Center Java API. Jira Cloud uses a
                different app model, so a script that worked on Data Center can fail on Cloud or return a different
                value without any error.
              </p>
              <p>
                I do the rewrite for Jira admins, and for Atlassian partners who want to hand off script porting on a
                client project.
              </p>
            </div>
          </div>
        </section>

        <section className="shell section" id="method">
          <p className="index">02 / Method</p>
          <h2>Port the script, then test that it behaves the same.</h2>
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
                <p>Rewrite it for ScriptRunner for Jira Cloud or as a Forge app, whichever fits the script.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Compare</h3>
                <p>Run the same cases on the original and the port, then run deliberately broken ports to check the cases catch them.</p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <h3>Deliver</h3>
                <p>
                  You get the Cloud code, the tests and a difference report.
                  {" "}
                  <Link href="/scriptrunner-cloud#example">See one script go through all four steps</Link>.
                </p>
              </div>
            </li>
          </ol>
        </section>

        <section className="band" id="pricing">
          <div className="shell">
            <p className="index">03 / Pricing</p>
            <h2>Prices by script count.</h2>
            <div className="price-grid">
              <article>
                <p className="price-kicker">Audit</p>
                <p className="price">$950</p>
                <p>Up to 50 scripts. Inventory, Cloud risk, and a recommended port order.</p>
              </article>
              <article>
                <p className="price-kicker">Starter port</p>
                <p className="price">$3,500</p>
                <p>Up to 5 scripts, with behavior tests for each port. Recompute for search is not listed in this tier.</p>
              </article>
              <article className="price-featured">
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
            <p className="price-footnote">
              The public demo did not build or test event-driven recompute.
              {" "}
              <Link href="/scriptrunner-cloud#pricing">What each tier delivers</Link>
            </p>
            <p className="free-offer">
              To start for free, send 5 scripts. You&apos;ll get a risk report in 5 business days.
            </p>
            <ul className="link-row">
              <li><a href={riskReportMailto}>Email the scripts</a></li>
              <li><a href={noCodeMailto}>Ask questions without sending code</a></li>
            </ul>
          </div>
        </section>

        <section className="shell section about" id="about">
          <p className="index">04 / About</p>
          <h2>One engineer, by email.</h2>
          <div className="prose">
            <p>
              Distomos LLC is a one-person studio in Denver, Colorado. I&apos;m James, and I do the porting, testing
              and correspondence myself. You can email me at
              {" "}
              <a href="mailto:james@distomostech.com">james@distomostech.com</a>.
            </p>
            <p>
              You don&apos;t need a sales call to start the risk report, and you can ask questions before sending any
              code. <Link href="/scriptrunner-cloud#handling">How your code is handled</Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
