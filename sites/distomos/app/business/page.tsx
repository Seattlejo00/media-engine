import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { inquiryEmail, inquiryHref, noCodeMailto, otherWorkHref } from "../site";

export const metadata: Metadata = {
  title: "Contact — Distomos",
  description: "Email Distomos about porting ScriptRunner for Jira Data Center scripts to Jira Cloud.",
  alternates: { canonical: "/business" },
};

const inquiryTypes = [
  ["01", "Questions before sending code", "The number of scripts, their types and a line on what each does. No code needed."],
  ["02", "The free risk report", "Up to 5 exported ScriptRunner scripts, with passwords, tokens and personal data removed. It's a written review, not a port, and it comes in 5 business days."],
  ["03", "A quote for an audit or port", "Your script count and Jira setup. Scope, price and delivery date are set in writing in the quote."],
];

export default function Business() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" className="business-page">
        <section className="hero shell page-hero">
          <div className="hero-copy">
            <p className="kicker">Contact</p>
            <h1>Ask first, or send scripts.</h1>
            <p className="lead">
              For Jira admins and Atlassian partners moving ScriptRunner scripts from Data Center to Jira Cloud.
              Everything starts by email, and you can ask questions before sending any code.
            </p>
            <div className="hero-actions">
              <a className="button" href={inquiryHref}>{inquiryEmail}</a>
              <Link className="text-link" href="/scriptrunner-cloud#handling">How your code is handled</Link>
            </div>
          </div>
        </section>
        <section className="shell section" aria-labelledby="business-paths-title">
          <p className="index">01 / What to include</p>
          <h2 id="business-paths-title">What to put in the email.</h2>
          <ol className="steps">
            {inquiryTypes.map(([number, title, description]) => (
              <li key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <ul className="link-row">
            <li><a href={noCodeMailto}>Email without code</a></li>
            <li><Link href="/scriptrunner-cloud#risk-report">Get a free 5-script risk report</Link></li>
          </ul>
        </section>
        <section className="band">
          <div className="shell split">
            <div>
              <p className="index">02 / Other work</p>
              <h2>Other software work.</h2>
            </div>
            <div className="prose">
              <p>
                For software work outside ScriptRunner, a short description of what you need is enough to start.
                Write to <a href={otherWorkHref}>{inquiryEmail}</a>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
