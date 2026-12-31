import Link from "next/link";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { noCodeMailto, sourceRepoUrl } from "./site";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="kicker">For Jira admins and Atlassian partners moving from Data Center to Cloud</p>
            <h1>Will your ScriptRunner scripts give the same answers on Jira Cloud?</h1>
            <p className="lead">
              I rewrite your Data Center Groovy scripts for ScriptRunner Cloud or Forge and test them against the
              originals. You get the Cloud code, tests you can rerun and a written record of every difference the
              tests find.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/scriptrunner-cloud#risk-report">Get a free 5-script risk report</Link>
              <a className="text-link" href={noCodeMailto}>Ask questions without sending code</a>
            </div>
            <p className="hero-offer">
              I&apos;ll review up to 5 exported scripts and tell you what could change, how I&apos;d move them and
              what I&apos;d test. The report is a written review, not a port, and you&apos;ll get it in 5 business days.
            </p>
            <p className="hero-fineprint">
              You don&apos;t need a sales call, and I never ask for production or administrator access. If you need an
              NDA, I&apos;ll sign yours before you send any files. I won&apos;t use AI tools on your code unless you
              agree in writing.
            </p>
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
              The scripts are small Forge scripted fields. ScriptRunner Cloud, listeners and Behaviours weren&apos;t
              tested. Forge field values show on the issue view but not in REST or JQL, unless a separate recompute updates search.
              {" "}
              <Link href="/scriptrunner-cloud#demo">Full results and limits</Link>
            </p>
            <p className="limit-note">
              In a separate Jira Cloud test, 24 of 28 cases passed across two listeners, a validator and a scripted field.{" "}
              <Link href="/scriptrunner-cloud/case-study">Read the ScriptRunner Cloud case study</Link>
            </p>
          </aside>
        </section>

        <section className="band">
          <div className="shell split">
            <div>
              <p className="index">01 / The problem</p>
              <h2>Opening the issue isn&apos;t enough to check a port.</h2>
            </div>
            <div className="prose">
              <p>
                ScriptRunner on Data Center uses a Java API that Jira Cloud doesn&apos;t have. Rewriting a script can
                change what it returns and where your team can use the result.
              </p>
              <p>
                <strong>The calculation can be wrong.</strong> In my demo, I deliberately broke a Forge port that
                counts completed stories under an epic. It counted 0 where the original counted 2, and the comparison
                tests caught it. None of the 68 test cases caught another deliberately broken port, which read only
                the first page of an issue&apos;s history. An extra test issue with 102 transitions did.
              </p>
              <p>
                <strong>The calculation can be right while search is out of date.</strong> This applies to Forge
                scripted fields. When I tested them on Jira Cloud, reading an issue through the API didn&apos;t
                trigger the calculation; Forge runs it only when someone opens the issue in Jira. So I added a separate
                step to calculate and store the values. Without updates when related issues change, filters can show
                an old value or none at all. That Forge test didn&apos;t cover ScriptRunner Cloud.
              </p>
              <p>
                My demo calculated and stored those values, and I ran that step from the test harness. It didn&apos;t
                test updating them automatically when issues change.
              </p>
              <p>
                If you find these requirements while scoping the migration, you can include them in the work. If you
                find them during acceptance testing, you may have to reopen the port and repeat the tests. Partners
                working to a fixed quote may have to absorb that rework.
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
          <p className="section-lead" style={{ marginTop: 24 }}>
            If Data Center is still running, now is a good time to record what your scripts return on real issues. I
            tested the original Groovy against a mocked Data Center API, but your existing results show what your
            team actually relies on. Atlassian Data Center reaches end of life on March 28, 2029.
          </p>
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
                <p>Up to 5 scripts. Cloud code, comparison tests and a difference report. This tier does not include automatic recompute when issues change.</p>
              </article>
              <article className="price-featured">
                <p className="price-kicker">Standard port</p>
                <p className="price">$6,000</p>
                <p>Up to 10 scripts. Cloud code, comparison tests, a difference report and event-driven recompute, so stored values stay current in search and filters.</p>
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
              The free risk report is a written review of up to 5 scripts, not a port. You&apos;ll get it in 5 business days.
            </p>
            <ul className="link-row">
              <li><Link href="/scriptrunner-cloud#risk-report">Get a free 5-script risk report</Link></li>
              <li><a href={noCodeMailto}>Ask questions without sending code</a></li>
            </ul>
          </div>
        </section>

        <section className="shell section about" id="about">
          <p className="index">04 / About</p>
          <h2>Why hand me the scripts?</h2>
          <div className="prose">
            <p>
              Distomos LLC is a one-person studio in Denver, Colorado. I&apos;m James, an independent engineer, and I
              do the porting, testing and correspondence myself. I work for a fixed price. I set the scope and
              price in writing before work starts. You get the ported code and the
              tests, which you can rerun.
            </p>
            <p>
              I&apos;m independent of Atlassian and Adaptavist. For each script I&apos;ll recommend Forge, ScriptRunner
              Cloud or a built-in replacement such as Jira Automation, whichever fits.
            </p>
            <p>
              If you&apos;re a Jira admin, you decide what must keep working and review the results without building
              the ports and tests yourself. If you&apos;re an Atlassian partner, I work alongside your team and take
              the ScriptRunner work at a published price while you run the client migration.
            </p>
            <p>
              Whoever you choose, ask to see how the original and the port performed on the same cases, and which
              differences still need a decision.
            </p>
            <p>
              You can email me at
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
