import type { Metadata } from "next";
import Link from "next/link";
import { RiskReportForm } from "../risk-report-form";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { inquiryEmail, noCodeMailto, riskReportMailto, sourceRepoUrl } from "../site";
import { groovyTruthySource, importanceGroovy, importancePort } from "./importance-code";

export const metadata: Metadata = {
  title: "ScriptRunner Cloud ports — Distomos",
  description:
    "For Jira admins and Atlassian partners: ScriptRunner for Jira Data Center Groovy scripts ported to Jira Cloud, with tests that compare each port to the original.",
  alternates: { canonical: "/scriptrunner-cloud" },
};

// The 8 Importance test cases from the Jira Cloud run on Dec 30, 2026.
// Port results were read back from Jira Cloud. M2 is the deliberately broken port.
const importanceCases = [
  { id: "imp-4x6", probability: "4", impact: "6", original: "24.0", port: "24", m2: "24", caught: false },
  { id: "imp-10x10", probability: "10", impact: "10", original: "100.0", port: "100", m2: "100", caught: false },
  { id: "imp-prob-zero", probability: "0", impact: "8", original: "null", port: "null", m2: "0", caught: true },
  { id: "imp-impact-empty", probability: "6", impact: "empty", original: "0.0", port: "0", m2: "0", caught: false },
  { id: "imp-prob-empty", probability: "empty", impact: "6", original: "null", port: "null", m2: "null", caught: false },
  { id: "imp-prob-unlisted", probability: "5", impact: "6", original: "null", port: "null", m2: "0", caught: true },
  { id: "imp-impact-unlisted", probability: "8", impact: "3", original: "0.0", port: "0", m2: "0", caught: false },
  { id: "imp-text-fields", probability: "8 (text field)", impact: "4 (text field)", original: "32.0", port: "32", m2: "32", caught: false },
];

const faqs = [
  [
    "Does the Connect deadline affect my scripts?",
    "Atlassian Connect, the legacy framework for building apps that extend Jira and Confluence, reaches end of support on January 31, 2027. That date is about Connect apps. It doesn't change how ScriptRunner Groovy runs on Data Center. The deadline for Data Center scripts is Data Center end of life on March 28, 2029.",
  ],
  [
    "What about listeners, Behaviours and scripts that call other apps?",
    "The demo covered scripted fields only. Listeners, Behaviours and scripts that call another app's Java API are where Cloud differs most from Data Center. In Cloud, listeners react to events after the change, not inside it. Behaviours depend on what Cloud UI modifications support for each field and view. Scripts that call another app depend on what that app exposes on Cloud. The risk report names these limits for each script.",
  ],
  [
    "We already migrated. Is it too late?",
    "No. If you still have the Data Center instance, or an export of what the old scripts returned, that's the reference a test needs. If you don't, the report can still say where the Cloud version is likely to differ, but it can't prove it.",
  ],
  [
    "Are you affiliated with Atlassian or Adaptavist?",
    "No. Distomos is independent. Adaptavist makes ScriptRunner.",
  ],
];

// Renders source one line per block so long lines wrap with a hanging indent
// instead of scrolling sideways. The text itself is unchanged.
function CodeLines({ source }: { source: string }) {
  return (
    <pre className="code-wrap">
      <code>
        {source.split("\n").map((line, index) => (
          <span className="code-line" key={index}>{line}</span>
        ))}
      </code>
    </pre>
  );
}

export default function ScriptRunnerCloudPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero shell page-hero">
          <div className="hero-copy">
            <p className="kicker">For Jira admins and Atlassian partners · Data Center to Cloud</p>
            <h1>Move your Groovy scripts to Cloud, with tests that check they behave the same.</h1>
            <p className="lead">
              I port ScriptRunner for Jira Data Center scripts to ScriptRunner for Jira Cloud or to a Forge app,
              whichever fits the script. Each port runs against the same test cases as the original Groovy, and every
              difference is written down.
            </p>
            <div className="hero-actions">
              <a className="button" href="#risk-report">Get a free 5-script risk report</a>
              <a className="text-link" href={noCodeMailto}>Ask questions without sending code</a>
              <a className="text-link" href="#example">See a worked example</a>
            </div>
            <p className="hero-offer">
              The free risk report is a written review of up to 5 scripts, not a port. You&apos;ll get it in 5
              business days.
            </p>
          </div>
        </section>

        <section className="band" id="demo">
          <div className="shell">
            <p className="index">01 / Demo results</p>
            <h2>11 public scripts, tested on Jira Cloud.</h2>
            <p className="outcome outcome-wide">
              <strong>45</strong> of 68 exact, <strong>23</strong> documented differences,
              {" "}
              <strong>0</strong> unexpected
            </p>
            <p className="section-lead">
              The originals are 11 ScriptRunner scripted fields from
              {" "}
              <a href={sourceRepoUrl}>Atlassian1989/scriptrunner-scriptedfields</a>, a public Apache-2.0 repository.
              I ported them to a Forge app and ran 68 test cases. The port ran on a Jira Cloud developer site, and the
              original Groovy ran unmodified against a mocked Data Center API, not a live Data Center instance. The
              port and test harness are not public; one field
              is shown in full <a href="#example">below</a>.
            </p>
            <figure className="run-figure">
              <table className="run-table">
                <caption className="sr-only">Jira Cloud run compared with the earlier mocked run</caption>
                <thead>
                  <tr>
                    <th scope="col"><span className="sr-only">Result</span></th>
                    <th scope="col">Jira Cloud run<span className="run-sub">Dec 30, 2026</span></th>
                    <th scope="col">Mocked run<span className="run-sub">Earlier, mocked Jira</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Scripted fields</th><td>11</td><td>11</td></tr>
                  <tr><th scope="row">Test cases</th><td>68</td><td>68</td></tr>
                  <tr><th scope="row">Exact matches</th><td>45</td><td>53</td></tr>
                  <tr><th scope="row">Documented differences</th><td>23</td><td>15</td></tr>
                  <tr><th scope="row">Unexpected results</th><td>0</td><td>0</td></tr>
                  <tr><th scope="row">Port errors</th><td>0</td><td>0</td></tr>
                  <tr>
                    <th scope="row">Broken ports caught</th>
                    <td>4 of 5<span className="run-sub">5 of 5 with the extra case</span></td>
                    <td>5 of 5</td>
                  </tr>
                </tbody>
              </table>
              <figcaption className="run-caption">
                I ran 5 deliberately broken ports against both. On Jira Cloud the 68 cases caught 4 of 5. One extra
                case, an issue with 102 transitions, caught the fifth, for 5 of 5. The mocked run used the same 11
                fields and 68 cases, before the Jira Cloud run.
              </figcaption>
            </figure>
            <dl className="term-list">
              <div>
                <dt>Exact match</dt>
                <dd>The port returned the same value as the original Groovy for the same input.</dd>
              </div>
              <div>
                <dt>Documented difference</dt>
                <dd>
                  The values differ, and the cause is known and written down with the result. Of the 23 on Jira Cloud,
                  9 also showed up in the mocked run: in 8 cases the original Groovy throws an error and the port
                  leaves the field empty for that issue, and in 1 case the original returns false, which a number field
                  can&apos;t store. The other 14 are test inputs that Jira Cloud couldn&apos;t reproduce exactly: in 5,
                  datetime custom fields keep only minutes, and in 9, transition and issue-update times on freshly
                  created test issues cannot be backdated.
                </dd>
              </div>
              <div>
                <dt>Unexpected result</dt>
                <dd>A difference with no known cause. These are treated as defects. There were none.</dd>
              </div>
            </dl>
            <div className="limit-box" id="limits">
              <p className="price-kicker">Limits found in this test</p>
              <h3>Issue view is not the same as search.</h3>
              <ul>
                <li>
                  The scripts in these runs are small, and they are all scripted fields ported to Forge. ScriptRunner
                  Cloud, listeners and Behaviours weren&apos;t tested.
                </li>
                <li>
                  Forge custom field value functions run on the Jira issue view, not over REST or JQL. I added a
                  separate step that calculated and stored the values, and ran it from the test harness. Keeping
                  stored values current when related issues change needs event-driven recompute, which this test did
                  not build or test.
                </li>
              </ul>
            </div>
            <p className="limit-note">
              In a separate Jira Cloud test, 24 of 28 cases passed across two listeners, a validator and a scripted field.{" "}
              <Link href="/scriptrunner-cloud/case-study">Read the ScriptRunner Cloud case study</Link>
            </p>
          </div>
        </section>

        <section className="shell section" id="example">
          <p className="index">02 / Worked example</p>
          <h2>The Importance field: original, port and test.</h2>
          <p className="section-lead">
            Importance multiplies two select fields, Probability and Impact. In Groovy, a probability of 0 counts as
            false, so the original returns null (an empty field) instead of 0. The port keeps that behavior.
          </p>

          <div className="code-pair">
            <figure className="code-block">
              <figcaption>
                Original: Importance_RISK.groovy, from
                {" "}
                <a href={sourceRepoUrl}>Atlassian1989/scriptrunner-scriptedfields</a> (commit 47f515f), Apache License 2.0.
                Unmodified apart from removed blank lines and trailing spaces.
              </figcaption>
              <CodeLines source={importanceGroovy} />
            </figure>
            <figure className="code-block">
              <figcaption>Port: importance.js, the Forge function deployed in the Jira Cloud test.</figcaption>
              <CodeLines source={importancePort} />
              <p className="code-caption">The helper it imports, from groovy.js:</p>
              <CodeLines source={groovyTruthySource} />
            </figure>
          </div>

          <h3 className="table-title">The 8 test cases</h3>
          <p className="table-note">
            The original ran unmodified. The port&apos;s value was read back from Jira Cloud. 24.0 is how Groovy prints
            a double; it is the same number as 24. All 8 cases were exact matches.
          </p>
          <div className="table-scroll">
            <table className="case-table">
              <thead>
                <tr>
                  <th scope="col">Case</th>
                  <th scope="col">Probability</th>
                  <th scope="col">Impact</th>
                  <th scope="col">Original (mocked Data Center API)</th>
                  <th scope="col">Port (Jira Cloud)</th>
                  <th scope="col">Broken port M2</th>
                </tr>
              </thead>
              <tbody>
                {importanceCases.map((row) => (
                  <tr key={row.id}>
                    <th scope="row"><code>{row.id}</code></th>
                    <td>{row.probability}</td>
                    <td>{row.impact}</td>
                    <td>{row.original}</td>
                    <td>{row.port}</td>
                    <td className={row.caught ? "caught" : undefined}>
                      {row.m2}{row.caught ? " (caught)" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="table-note">
            M2 is one of the 5 deliberately broken ports. It treats probability 0 as a valid number, so it returns 0
            where the original returns null. 2 of the 8 cases caught it: probability 0, and probability 5, which is not
            one of the listed options, so the original falls back to 0.
          </p>
        </section>

        <section className="band" id="deliverables">
          <div className="shell">
            <p className="index">03 / What you get</p>
            <h2>Deliverables and timing.</h2>
            <dl className="term-list">
              <div>
                <dt>Cloud target</dt>
                <dd>
                  Whichever fits the script: ScriptRunner for Jira Cloud, or a small Forge app when ScriptRunner Cloud
                  can&apos;t do the job or you&apos;d rather not depend on it. Some scripts are better replaced by Jira
                  Automation or built-in features, and the report says so.
                </dd>
              </div>
              <div>
                <dt>Paid ports</dt>
                <dd>
                  The Cloud code, the tests and the difference report. You deploy the code to a Cloud sandbox you
                  control and can run the tests there.
                </dd>
              </div>
              <div>
                <dt>Audit</dt>
                <dd>Inventory, Cloud risk and a recommended port order for up to 50 scripts.</dd>
              </div>
              <div>
                <dt>Free risk report</dt>
                <dd>
                  For each script: what it does, the recommended Cloud target, what it depends on, behavior likely to
                  change in Cloud, and the test cases that would show whether a port is correct. It is a written
                  review, not a port.
                </dd>
              </div>
              <div>
                <dt>Timing</dt>
                <dd>
                  The free report comes in 5 business days. The delivery date for paid work is set in writing in the
                  quote.
                </dd>
              </div>
              <div>
                <dt>What counts as a script</dt>
                <dd>
                  Each ScriptRunner script counts as one: a scripted field, listener, post-function, validator or
                  condition. Scope is confirmed in writing before work starts.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="shell section" id="single-script-pilot">
          <h2>Single-script pilot</h2>
          <p className="price"><strong>About $500 fixed</strong></p>
          <p className="section-lead">Want to see how I’d handle one of your scripts before committing to the $950 audit or a $3,500 or $6,000 port package? I’ll port and test one simple ScriptRunner script from Jira Data Center or Server to Jira Cloud.</p>
          <ul className="plain-list section-lead">
            <li><strong>Send me</strong> the script, a short description of what it does and an example of the expected behavior.</li>
            <li><strong>Before you pay</strong>, I’ll confirm in writing whether the script fits the pilot. Listeners and Forge are out of scope.</li>
            <li><strong>You’ll get</strong> the Jira Cloud script, a written test plan, results comparing the Cloud version with the original behavior, and 14 days of defect fixes.</li>
          </ul>
          <p className="section-lead">In my <a href="https://distomostech.com/scriptrunner-cloud/case-study">case study</a>, I ported 4 public ScriptRunner Server scripts to Jira Cloud. Of 28 test cases, 24 passed in full, 1 failed, 1 was partial, 1 was blocked and 1 was not run. I traced the failure to Atlassian’s October 2025 change. The create and edit APIs no longer enforce screens.</p>
          <p className="section-lead">Use the contact option on this site to send me your script for review.</p>
        </section>

        <section className="shell section" id="pricing">
          <p className="index">04 / Pricing</p>
          <h2>Start with an audit, or port a set number of scripts.</h2>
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
          <div className="limit-box recompute-note">
            <p className="price-kicker">About recompute</p>
            <p>
              A Forge field&apos;s value function runs only when someone opens the issue. For the value to stay current
              in JQL, filters and REST, the app has to recompute and store it when issues change. The Standard port
              includes that; the $3,500 Starter port does not. The public demo did not build or test event-driven recompute, so there is no result for
              it on this page. If your fields need to work in search, say so when you ask for a quote.
            </p>
          </div>
        </section>

        <section className="band" id="handling">
          <div className="shell split">
            <div>
              <p className="index">05 / Handling</p>
              <h2>Your code, NDAs and AI tools.</h2>
            </div>
            <div className="prose">
              <ul className="plain-list handling-list">
                <li>I work only from exported scripts. I never ask for production or administrator access to your Jira.</li>
                <li>If you need an NDA, send yours and I&apos;ll sign it before you send any files.</li>
                <li>Remove passwords, API tokens, private keys and personal data before you send scripts. Don&apos;t send production issue exports or site backups.</li>
                <li>
                  I use AI coding tools for analysis, porting and test writing, and I review every result. I&apos;ll
                  tell you which tools I use before you send anything, and I won&apos;t use them on your files unless
                  you agree in writing.
                </li>
                <li>Your code, results and name are never published without your written permission.</li>
              </ul>
              <p>
                You can also start without sending code. Email the number of scripts, their types and a line on what
                each one does, or just your questions.
              </p>
              <p><a className="button" href={noCodeMailto}>Email without code</a></p>
            </div>
          </div>
        </section>

        <section className="shell section" id="faq">
          <p className="index">06 / FAQ</p>
          <h2>Questions the demo doesn&apos;t answer.</h2>
          <div className="faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary><span>{question}</span></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="band" id="risk-report">
          <div className="shell">
            <p className="index">07 / Free risk report</p>
            <h2>Get a free 5-script risk report in 5 business days.</h2>
            <p className="section-lead">
              It&apos;s a written review of up to 5 scripts, not a port. Email the exported scripts to <a href={riskReportMailto}>{inquiryEmail}</a> or use the form. Remove
              passwords, tokens and personal data first.
            </p>
            <RiskReportForm />
            <p className="back-home"><Link href="/">Back to the Distomos homepage</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
