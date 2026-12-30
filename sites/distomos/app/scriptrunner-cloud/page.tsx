import type { Metadata } from "next";
import Link from "next/link";
import { RiskReportForm } from "../risk-report-form";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { inquiryEmail, riskReportMailto } from "../site";

export const metadata: Metadata = {
  title: "ScriptRunner Cloud ports — Distomos",
  description:
    "Port ScriptRunner for Jira Data Center Groovy scripts to Jira Cloud and Forge, with behavior tests that compare each port to the original.",
  alternates: { canonical: "/scriptrunner-cloud" },
};

const faqs = [
  [
    "What is the free offer?",
    "Send 5 ScriptRunner for Jira Data Center Groovy scripts. Distomos returns a risk report in 5 business days.",
  ],
  [
    "What did the public demo measure?",
    "Both runs used 11 scripted fields from a public Apache-2.0 repository and 68 test cases. The mocked run recorded 53 exact matches, 15 documented differences, 0 unexpected results, and caught 5 of 5 deliberately broken ports. The Jira Cloud run on December 30, 2026 recorded 45 exact matches, 23 documented differences, 0 unexpected results, and 0 errors. With the 68 cases, that Cloud run caught 4 of 5 broken ports. After 1 extra case, an issue with 102 transitions, it caught 5 of 5.",
  ],
  [
    "What are the limits of these runs?",
    "The scripts in these runs are small. Forge custom field value functions run on the Jira issue view, not over REST or JQL. Making those values readable in search needs event-driven recompute, which this test did not build. That is a limit found in this work, and it is listed with the demo results.",
  ],
  [
    "Why do the Atlassian dates matter?",
    "Connect end of support is January 31, 2027. Atlassian Data Center reaches end of life on March 28, 2029. Cloud migrations that still depend on Data Center ScriptRunner need a plan before those dates.",
  ],
  [
    "Does a documented difference mean the port failed?",
    "A documented difference is a recorded change between the original result and the port. An unexpected result is a mismatch the tests did not account for. The public demo recorded none of those.",
  ],
  [
    "What do the prices cover?",
    "$950 audits up to 50 scripts. The starter port is $3,500 for up to 5 scripts. The standard port is $6,000 for up to 10 scripts and includes event-driven recompute so values stay current in search and filters. More than 10 scripts is a custom quote.",
  ],
  [
    "How do I send scripts?",
    `Email up to 5 scripts to ${inquiryEmail}, or use the form on this page. The form opens your email client. This website does not upload the scripts to a new service.`,
  ],
];

export default function ScriptRunnerCloudPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero shell page-hero">
          <div className="hero-copy">
            <p className="kicker">ScriptRunner for Jira · Data Center to Cloud</p>
            <h1>Move Groovy scripts to Cloud with tests that compare behavior.</h1>
            <p className="lead">
              Distomos ports ScriptRunner for Jira Data Center scripts to Jira Cloud and Forge. Each port is checked
              against the original with behavior tests.
            </p>
            <p className="dates">
              Connect end of support is January 31, 2027. Data Center end of life is March 28, 2029.
            </p>
            <div className="hero-actions">
              <a className="button" href="#risk-report">Free 5-script risk report</a>
              <a className="text-link" href="#demo">See demo results and limits</a>
            </div>
          </div>
        </section>

        <section className="band" id="problem">
          <div className="shell split">
            <div>
              <p className="index">01 / Problem</p>
              <h2>Cloud is a different runtime.</h2>
            </div>
            <div className="prose">
              <p>
                ScriptRunner Groovy on Data Center can call the Data Center Java API, read local configuration, and rely
                on Server or Data Center app behavior. Jira Cloud does not run that environment. Forge apps use a
                different API surface, different permissions, and different limits.
              </p>
              <p>
                A rewrite that “looks right” can still change field values, skip a condition, or fail on an edge case.
                Distomos treats the original script’s behavior as the specification and tests the port against it.
              </p>
            </div>
          </div>
        </section>

        <section className="shell section" id="method">
          <p className="index">02 / Method</p>
          <h2>Behavior tests, not a visual check.</h2>
          <ol className="steps">
            <li>
              <span>01</span>
              <div>
                <h3>Capture the original behavior</h3>
                <p>Identify inputs, Jira state, and outputs for each script. Write cases that cover the paths that matter.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Port to Cloud and Forge</h3>
                <p>Rewrite the Groovy for the Cloud app model. Keep the original cases as the acceptance check.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Compare results</h3>
                <p>Run the same cases on the original and the port. Exact matches, documented differences, and unexpected results are counted separately.</p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <h3>Break the port on purpose</h3>
                <p>The harness is also checked with deliberately broken ports, so a silent mismatch is less likely to pass.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="band" id="demo">
          <div className="shell">
            <p className="index">03 / Demo results</p>
            <h2>Public repository. Counted outcomes.</h2>
            <p className="section-lead">
              Both runs used 11 scripted fields from a public Apache-2.0 repository and the same 68 cases.
              No client names, logos, or testimonials are listed here because none are published.
            </p>
            <div className="run-compare">
              <article className="run-card">
                <p className="price-kicker">Jira Cloud run · Dec 30, 2026</p>
                <h3>Jira Cloud developer site</h3>
                <dl className="stat-grid">
                  <div><dt>Scripted fields</dt><dd>11</dd></div>
                  <div><dt>Test cases</dt><dd>68</dd></div>
                  <div><dt>Exact matches</dt><dd>45</dd></div>
                  <div><dt>Documented differences</dt><dd>23</dd></div>
                  <div><dt>Unexpected results</dt><dd>0</dd></div>
                  <div><dt>Errors</dt><dd>0</dd></div>
                  <div><dt>Broken ports, 68 cases</dt><dd>4 of 5</dd></div>
                  <div><dt>Broken ports, plus 1 case</dt><dd>5 of 5</dd></div>
                </dl>
                <ul className="plain-list">
                  <li>9 of the 23 documented differences are the same differences as the mocked demo.</li>
                  <li>14 are inputs that Jira Cloud stores differently: datetime custom fields keep only minutes, and comment and changelog timestamps cannot be backdated.</li>
                  <li>For all 14, rerunning the original Groovy on the data Jira actually stored matched the Forge port.</li>
                  <li>The extra case used to catch the fifth broken port was an issue with 102 transitions.</li>
                </ul>
              </article>
              <article className="run-card">
                <p className="price-kicker">Mocked run</p>
                <h3>Earlier mocked Jira run</h3>
                <dl className="stat-grid">
                  <div><dt>Scripted fields</dt><dd>11</dd></div>
                  <div><dt>Test cases</dt><dd>68</dd></div>
                  <div><dt>Exact matches</dt><dd>53</dd></div>
                  <div><dt>Documented differences</dt><dd>15</dd></div>
                  <div><dt>Unexpected results</dt><dd>0</dd></div>
                  <div><dt>Broken ports caught</dt><dd>5 of 5</dd></div>
                </dl>
                <p>This earlier run used mocked Jira. It is kept here so the Cloud numbers can be compared with it.</p>
              </article>
            </div>
            <div className="limit-box" id="limits">
              <p className="price-kicker">Limits found in this test</p>
              <h3>Issue view is not the same as search.</h3>
              <ul>
                <li>The scripts in these runs are small.</li>
                <li>
                  Forge custom field value functions run on the Jira issue view, not over REST or JQL. Making those
                  values readable in search needs event-driven recompute, which this test did not build.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="shell section" id="pricing">
          <p className="index">04 / Pricing</p>
          <h2>Audit first, or port a bounded set.</h2>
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
        </section>

        <section className="band" id="faq">
          <div className="shell">
            <p className="index">05 / FAQ</p>
            <h2>Direct answers.</h2>
            <div className="faq-list">
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="shell section" id="risk-report">
          <p className="index">06 / Free risk report</p>
          <h2>Send 5 scripts. Get a risk report in 5 business days.</h2>
          <p className="section-lead">
            Email the scripts to <a href={riskReportMailto}>{inquiryEmail}</a>, or fill in the form. The form opens your
            email client. Attach the scripts before you send.
          </p>
          <RiskReportForm />
          <p className="back-home"><Link href="/">Back to the Distomos homepage</Link></p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
