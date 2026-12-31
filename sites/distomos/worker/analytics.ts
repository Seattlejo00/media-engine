import pages from "../build/analytics-pages.json";

export { pages };
export const events = ["page-view", "cta-free-risk-report", "cta-no-code-questions", "risk-report-submitted"];
const owners = new Set([
  "50a3a64ac95f7596f5f44c609450f23dc243e6093cf7125f3c4a4c5456a500af",
  "3729c0b775448fa01bec9a774a3eac922decd072345bac7a666c2370cd0c420d",
]);

const denver = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Denver" });
export function today() {
  return denver.format(new Date());
}

export function reply(body: string | null, status: number) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}

type Row = { day: string; page: string; event: string; count: number };

function escapeHtml(value: string | number) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function table(label: string, groups: string[], rows: Row[], key?: "day" | "page") {
  const body = groups.map(group => {
    const matches = key ? rows.filter(row => row[key] === group) : rows;
    const cells = events.map(event => {
      const count = matches.reduce((sum, row) => row.event === event ? sum + row.count : sum, 0);
      return `<td>${escapeHtml(count)}</td>`;
    });
    return `<tr><th scope="row">${escapeHtml(group)}</th>${cells.join("")}</tr>`;
  });
  return `<div><table><thead><tr><th>${escapeHtml(label)}</th><th>Page views</th>
    <th>Free risk report clicks</th><th>No-code question clicks</th><th>Risk report submissions</th></tr></thead>
    <tbody>${body.join("")}</tbody></table></div>`;
}

export async function dashboard(request: Request, db: D1Database) {
  if (request.method !== "GET") return reply("Method not allowed", 405);
  const email = request.headers.get("oai-authenticated-user-email")?.trim().toLowerCase();
  if (!email) {
    return reply('<!doctype html><title>Sign in</title><a target="_top" href="/signin-with-chatgpt?return_to=%2Fanalytics">Sign in with ChatGPT</a>', 200);
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  if (!owners.has(hash)) return reply("Forbidden", 403);

  // Subtract calendar days from the Denver date, independent of DST transitions.
  const end = Date.parse(today());
  const days = Array.from({ length: 30 }, (_, i) =>
    new Date(end - i * 86400000).toISOString().slice(0, 10));
  const { results } = await db.prepare(
    "SELECT day, page, event, count FROM daily_analytics WHERE day BETWEEN ? AND ?"
  ).bind(days[29], days[0]).all<Row>();

  return reply(`<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Distomos analytics</title>
    <style>
      body{font:16px/1.5 system-ui;color:#132e3a;margin:3rem auto;padding:0 1rem;max-width:60rem}
      div{overflow:auto;margin-bottom:2rem}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
      td,th{padding:.6rem;text-align:right;border-bottom:1px solid #dae4e6}
      th:first-child{text-align:left;white-space:nowrap}thead{background:#e8f5f2}
    </style>
    <h1>Distomos analytics</h1><p>Last 30 days including today · America/Denver</p>
    ${table("Period", ["Total"], results)}
    ${table("Page", pages, results, "page")}
    ${table("Day", days, results, "day")}</html>`, 200);
}
