import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { contextWindowUrl, inquiryEmail, inquiryHref, mondayUrl } from "../site";

export const metadata: Metadata = {
  title: "Contact — Distomos",
  description: "Email Distomos about ScriptRunner Cloud ports, software work, Monday Numbers, or The Context Window.",
  alternates: { canonical: "/business" },
};

const inquiryTypes = [
  ["01", "ScriptRunner Cloud", "Audits and ports of ScriptRunner for Jira Data Center Groovy scripts, with behavior tests. Start with 5 scripts for a free risk report."],
  ["02", "Software for a small business", "AI tools and custom software. Describe the workflow, the systems involved, and any date that matters."],
  ["03", "Monday Numbers", "Questions about the Monday Numbers waitlist. The product is in development and does not run payroll."],
  ["04", "The Context Window", "Partnerships, sponsorships, press, and other inquiries about the daily AI briefing."],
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
            <h1>Write to Distomos.</h1>
            <p className="lead">
              Email is the contact path. Include the work you need, the systems involved, and any timing that matters.
            </p>
            <div className="hero-actions">
              <a className="button" href={inquiryHref}>{inquiryEmail}</a>
              <Link className="text-link" href="/scriptrunner-cloud#risk-report">ScriptRunner risk report</Link>
            </div>
          </div>
        </section>
        <section className="shell section" aria-labelledby="business-paths-title">
          <p className="index">01 / What to write about</p>
          <h2 id="business-paths-title">One inbox. Four common reasons.</h2>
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
        </section>
        <section className="band">
          <div className="shell split">
            <div>
              <p className="index">02 / Start</p>
              <h2>Send the details you already have.</h2>
            </div>
            <div className="prose">
              <p>
                For ScriptRunner work, attach up to 5 scripts if you want the free risk report. For other work, a short
                description is enough to start.
              </p>
              <p>
                Monday Numbers: <a href={mondayUrl} target="_blank" rel="noopener noreferrer">product page and waitlist</a>.
                The Context Window: <a href={contextWindowUrl} target="_blank" rel="noopener noreferrer">publication site</a>.
              </p>
              <p><a className="button" href={inquiryHref}>Email {inquiryEmail}</a></p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
