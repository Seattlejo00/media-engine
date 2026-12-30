export const inquiryEmail = "james@distomostech.com";
export const contextWindowUrl =
  process.env.NEXT_PUBLIC_CONTEXT_WINDOW_URL || "https://contextwindow.distomostech.com";
export const mondayUrl = "https://monday.distomostech.com";
export const spotifyUrl = "https://open.spotify.com/show/033OoZlyZBlEwCd6kmNdpT";
export const youtubeUrl = "https://www.youtube.com/@TheContextWindow-q1z";

export const inquiryHref = `mailto:${inquiryEmail}?subject=${encodeURIComponent("Business inquiry for Distomos")}`;
export const riskReportMailto = `mailto:${inquiryEmail}?subject=${encodeURIComponent("ScriptRunner Cloud risk report — 5 scripts")}&body=${encodeURIComponent(
  "Please attach up to 5 ScriptRunner for Jira Data Center Groovy scripts.\n\nJira setup (Data Center / Server / already moving to Cloud):\nApproximate script count:\nAnything that must keep working:\n",
)}`;
