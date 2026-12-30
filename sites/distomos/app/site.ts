export const inquiryEmail = "james@distomostech.com";
export const mondayUrl = "https://monday.distomostech.com";

export const inquiryHref = `mailto:${inquiryEmail}?subject=${encodeURIComponent("Business inquiry for Distomos")}`;
export const riskReportMailto = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner Cloud risk report — 5 scripts")}&body=${encodeURIComponent(
  "Please attach up to 5 ScriptRunner for Jira Data Center Groovy scripts.\n\nJira setup (Data Center / Server / already moving to Cloud):\nApproximate script count:\nAnything that must keep working:\n",
)}`;
