"use client";

import { FormEvent, useState } from "react";
import { inquiryEmail, riskReportMailto } from "./site";

export function RiskReportForm() {
  const [opened, setOpened] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const company = String(data.get("company") || "").trim();
    const setup = String(data.get("setup") || "").trim();
    const count = String(data.get("count") || "").trim();
    const notes = String(data.get("notes") || "").trim();

    const details = [
      name ? `Name: ${name}` : "",
      email ? `Reply email: ${email}` : "",
      company ? `Company: ${company}` : "",
      setup ? `Jira setup: ${setup}` : "",
      count ? `Approximate script count: ${count}` : "",
      notes ? `Notes:\n${notes}` : "",
    ].filter((line) => line !== "");
    const body = ["Please attach up to 5 exported ScriptRunner for Jira Data Center Groovy scripts. Remove passwords, API tokens, private keys and personal data first.", "", ...details].join("\n");

    const href = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner Cloud risk report — 5 scripts")}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setOpened(true);
  }

  return (
    <form className="risk-form" onSubmit={onSubmit}>
      <p className="form-note">
        This form opens your email client. Distomos does not receive the fields until you send the message.
        Attach up to 5 scripts to that email.
      </p>
      <div className="form-grid">
        <label>
          First name
          <input name="name" type="text" autoComplete="given-name" />
        </label>
        <label>
          Work email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Company
          <input name="company" type="text" autoComplete="organization" />
        </label>
        <label>
          Approximate script count
          <input name="count" type="text" inputMode="numeric" />
        </label>
        <label className="full">
          Jira setup
          <select name="setup" defaultValue="Data Center">
            <option>Data Center</option>
            <option>Server</option>
            <option>Already moving to Cloud</option>
            <option>Not sure</option>
          </select>
        </label>
        <label className="full">
          What must keep working
          <textarea name="notes" rows={5} />
        </label>
      </div>
      <div className="form-actions">
        <button className="button" type="submit">Open email with these details</button>
        <a href={riskReportMailto}>Or email {inquiryEmail} directly</a>
      </div>
      {opened ? (
        <p className="form-success" role="status">
          If your email client opened, attach the scripts and send the message. If it did not, write to {inquiryEmail}.
        </p>
      ) : null}
    </form>
  );
}
