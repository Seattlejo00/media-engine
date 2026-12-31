import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

const personalDetailPattern = /O['’]?Connor|oconnor|Alkire|Littleton|headshot|portrait|\bphone\b/i;

test("server-renders the finished Distomos homepage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Distomos — ScriptRunner Cloud ports for Jira admins and Atlassian partners<\/title>/i);
  assert.match(html, /Will your ScriptRunner scripts give the same answers on Jira Cloud\?/);
  assert.match(html, /For Jira admins and Atlassian partners/);
  assert.doesNotMatch(html, /small business|AI tools and software/i);
  assert.match(html, /March 28, 2029/);
  assert.match(html, /href="https:\/\/github\.com\/Atlassian1989\/scriptrunner-scriptedfields"/);
  assert.match(html, /href="\/scriptrunner-cloud#example"/);
  assert.match(html, /An exact match means the port returned the same value as the original Groovy\./);
  assert.match(html, /did not build or test event-driven recompute/);
  assert.match(html, /href="\/scriptrunner-cloud"/);
  assert.match(html, /\$950/);
  assert.match(html, /\$3,500/);
  assert.match(html, /\$6,000/);
  assert.match(html, /Custom quote/);
  assert.doesNotMatch(html, /\$11,000/);
  assert.doesNotMatch(html, /Monday Numbers|monday\.distomostech\.com|Other Distomos projects|href="\/#work"/i);
  assert.doesNotMatch(html, /Context Window|contextwindow\.distomostech\.com|open\.spotify\.com|youtube\.com\/@TheContextWindow/i);
  assert.match(html, /href="\/business"/);
  assert.match(html, /james@distomostech\.com/);
  assert.match(html, /Tested on Jira Cloud/);
  assert.match(html, /Forge field values show on the issue view but not in REST or JQL, unless a separate recompute updates search\./);
  assert.match(html, />45</);
  assert.match(html, />23</);
  assert.match(html, /4 of 5/);
  assert.doesNotMatch(html, /real Jira Cloud test is in progress/);
  assert.doesNotMatch(html, /▶|Ⅱ/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|SoundHelix/i);
  assert.doesNotMatch(html, /<form|type="email"/i);
  assert.doesNotMatch(html, personalDetailPattern);
  assert.doesNotMatch(html, /See the shape of what/);
});

test("server-renders the ScriptRunner Cloud page", async () => {
  const response = await render("/scriptrunner-cloud");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /ScriptRunner Cloud ports — Distomos/);
  assert.match(html, /Jira Cloud run/);
  assert.match(html, /Mocked run/);
  assert.match(html, /Dec 30, 2026/);
  assert.match(html, />45</);
  assert.match(html, />23</);
  assert.match(html, /4 of 5/);
  assert.match(html, /102 transitions/);
  assert.match(html, /datetime custom fields keep only minutes/);
  assert.match(html, /cannot be backdated/);
  assert.match(html, /not over REST or JQL/);
  assert.match(html, /event-driven recompute/);
  assert.match(html, /Limits found in this test/);
  assert.match(html, /Issue view is not the same as search/);
  assert.match(html, /scripts in these runs are small/);
  assert.doesNotMatch(html, /Monday Numbers|monday\.distomostech\.com/i);
  assert.doesNotMatch(html, /real Jira Cloud test is in progress/);
  assert.doesNotMatch(html, /Tested against mocked Jira so far/);
  assert.match(html, /<h2>Single-script pilot<\/h2>.*About \$500 fixed.*<\/section>\s*<section [^>]*id="pricing"/s);
  assert.match(html, /\$950/);
  assert.match(html, /\$3,500/);
  assert.match(html, /\$6,000/);
  assert.match(html, /Custom quote/);
  assert.match(html, /Starter port/);
  assert.match(html, /Standard port/);
  assert.doesNotMatch(html, /\$11,000/);
  assert.doesNotMatch(html, /up to 40 scripts/);
  assert.match(html, /5 business days/);
  assert.match(html, /mailto:james@distomostech\.com/);
  assert.match(html, /<iframe[^>]*data-tally-src="https:\/\/tally\.so\/embed\/8NGRll[^"]*"/);
  assert.match(html, /id="risk-report"/);
  assert.match(html, /or email <a[^>]*href="mailto:james@distomostech\.com[^"]*"[^>]*>james@distomostech\.com<\/a>/);
  assert.doesNotMatch(html, /This form opens your email client/);
  assert.match(html, /Apache-2.0/);
  assert.match(html, />11</);
  assert.match(html, />68</);
  assert.match(html, />53</);
  assert.match(html, />15</);
  assert.match(html, /5 of 5/);
  assert.match(html, /href="https:\/\/github\.com\/Atlassian1989\/scriptrunner-scriptedfields"/);
  assert.match(html, /id="example"/);
  assert.match(html, /Importance_RISK\.groovy/);
  assert.match(html, /return groovyTruthy\(prob\) \? prob \* impact : null;/);
  assert.match(html, /imp-prob-zero/);
  assert.match(html, /imp-text-fields/);
  assert.match(html, /2 of the 8 cases caught it/);
  assert.match(html, /Apache License 2\.0/);
  assert.match(html, /id="handling"/);
  assert.match(html, /never ask for production or administrator access/);
  assert.match(html, /won&#x27;t use them on your files unless\s+you agree in writing|won't use them on your files unless\s+you agree in writing/);
  assert.match(html, /Email without code/);
  assert.match(html, /did not build or test event-driven recompute/);
  assert.match(html, /delivery date for paid work is set in writing/);
  assert.match(html, /Each ScriptRunner script counts as one/);
  assert.match(html, /January 31, 2027/);
  assert.match(html, /That date is about Connect apps/);
  assert.doesNotMatch(html, /small business|AI tools and software/i);
  assert.doesNotMatch(html, /defense|aerospace|government|Lockheed|SOC 2|ISO 27001/i);
  assert.doesNotMatch(html, personalDetailPattern);
});

test("server-renders the contact page", async () => {
  const response = await render("/business");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Contact — Distomos/);
  assert.match(html, /mailto:james@distomostech\.com/);
  assert.match(html, /moving ScriptRunner scripts from Data Center to Jira Cloud/);
  assert.match(html, /For Jira admins and Atlassian partners/);
  assert.doesNotMatch(html, /small business/i);
  assert.match(html, /What to put in the email/);
  assert.match(html, /Questions before sending code/);
  assert.doesNotMatch(html, /Two common reasons to email|Send the details you already have|AI tools and custom software/);
  assert.doesNotMatch(html, /Monday Numbers|monday\.distomostech\.com/i);
  assert.doesNotMatch(html, /Context Window|contextwindow\.distomostech\.com/i);
  assert.doesNotMatch(html, /Jobber|\$412/);
  assert.doesNotMatch(html, personalDetailPattern);
});

test("ships the required imagery and site metadata", async () => {
  const [page, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(page, /latest-episode|Context Window|contextwindow|Monday Numbers|mondayUrl/i);
  assert.match(layout, /metadataBase: new URL\("https:\/\/distomostech\.com"\)/);
  await access(new URL("../public/og.png", import.meta.url));
  await access(new URL("../public/favicon.svg", import.meta.url));
});

test("links both landing pages to the four-script case study", async () => {
  const path = "/scriptrunner-cloud/case-study";
  for (const entry of ["/", "/scriptrunner-cloud"]) {
    assert.ok((await (await render(entry)).text()).includes(`href="${path}"`));
  }
  const response = await render(path);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /24 of 28 cases passed in full/);
  assert.match(html, /id="results"/);
  assert.match(html, /Dmitriy Tsyganok/);
  assert.match(html, /Javier Orellana/);
  assert.match(html, /href="\/scriptrunner-cloud#risk-report"/);
  assert.doesNotMatch(html, personalDetailPattern);
  assert.doesNotMatch(html, /monday|tel:|<img\b/i);
});

test("both articles load the tracker with the same public routes", async () => {
  const pages = JSON.parse(await readFile("build/analytics-pages.json", "utf8"));
  for (const path of ["/scriptrunner-cloud/case-study", "/scriptrunner-cloud/lessons"]) {
    const html = await (await render(path)).text();
    const scripts = html.match(/<script[^>]*src="\/analytics\.js"[^>]*>/g);
    assert.equal(scripts?.length, 1);
    const data = scripts[0].match(/data-pages="([^"]+)"/)[1].replaceAll("&quot;", '"');
    assert.deepEqual(JSON.parse(data), pages);
    assert.ok(pages.includes(path));
  }
});
