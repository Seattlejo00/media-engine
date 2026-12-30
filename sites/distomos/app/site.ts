export const inquiryEmail = "james@distomostech.com";

export const sourceRepoUrl = "https://github.com/Atlassian1989/scriptrunner-scriptedfields";

export const inquiryHref = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner question for Distomos")}`;
export const riskReportMailto = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner Cloud risk report — 5 scripts")}&body=${encodeURIComponent(
  "Please attach up to 5 exported ScriptRunner for Jira Data Center Groovy scripts. Remove passwords, API tokens, private keys and personal data first.\n\nJira setup (Data Center / Server / already moving to Cloud):\nApproximate script count:\nAnything that must keep working:\n",
)}`;
export const noCodeMailto = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner scripts — questions before sending code")}&body=${encodeURIComponent(
  "No scripts attached.\n\nNumber of scripts:\nScript types (scripted fields, listeners, post-functions, validators, conditions, other):\nWhat they do, one line each:\nQuestions:\n",
)}`;
export const otherWorkHref = `mailto:${inquiryEmail}?subject=${encodeURIComponent("Software work inquiry for Distomos")}`;
