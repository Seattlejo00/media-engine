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
  assert.match(html, /<title>Distomos — ScriptRunner Cloud ports and software for small businesses<\/title>/i);
  assert.match(html, /Port your ScriptRunner scripts to Jira Cloud and test that they still work the same way\./);
  assert.match(html, /January 31, 2027/);
  assert.match(html, /March 28, 2029/);
  assert.match(html, /href="\/scriptrunner-cloud"/);
  assert.match(html, /\$950/);
  assert.match(html, /\$3,500/);
  assert.match(html, /\$6,000/);
  assert.match(html, /Custom quote/);
  assert.doesNotMatch(html, /\$11,000/);
  assert.match(html, /Monday Numbers/);
  assert.match(html, /https:\/\/monday\.distomostech\.com/);
  assert.match(html, /It calculates earnings but doesn(?:&#x27;|')t run payroll or move money\./);
  const episode = JSON.parse(await readFile(new URL("../app/latest-episode.json", import.meta.url), "utf8"));
  assert.ok(html.includes(episode.title));
  assert.match(html, /https:\/\/contextwindow\.distomostech\.com/);
  assert.match(html, /https:\/\/open\.spotify\.com\/show\/033OoZlyZBlEwCd6kmNdpT/);
  assert.match(html, /https:\/\/www\.youtube\.com\/@TheContextWindow-q1z/);
  assert.match(html, /href="\/business"/);
  assert.match(html, /class="playback-icon"/);
  assert.match(html, /james@distomostech\.com/);
  assert.match(html, /Jira Cloud run/);
  assert.match(html, /Mocked run/);
  assert.match(html, /53 exact matches, 15 documented differences, 0 unexpected results/);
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
  assert.doesNotMatch(html, /real Jira Cloud test is in progress/);
  assert.doesNotMatch(html, /Tested against mocked Jira so far/);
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
  assert.match(html, /<form/);
  assert.match(html, /Apache-2.0/);
  assert.match(html, />11</);
  assert.match(html, />68</);
  assert.match(html, />53</);
  assert.match(html, />15</);
  assert.match(html, /5 of 5/);
  assert.doesNotMatch(html, personalDetailPattern);
});

test("server-renders the contact page", async () => {
  const response = await render("/business");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Contact — Distomos/);
  assert.match(html, /mailto:james@distomostech\.com/);
  assert.match(html, /ScriptRunner Cloud/);
  assert.match(html, /Monday Numbers/);
  assert.match(html, /https:\/\/monday\.distomostech\.com/);
  assert.match(html, /The Context Window/);
  assert.doesNotMatch(html, /Jobber|\$412/);
  assert.doesNotMatch(html, personalDetailPattern);
});

test("ships the required imagery and pipeline-owned episode data", async () => {
  const [page, latest, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/latest-episode.json", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);
  const episode = JSON.parse(latest);
  assert.match(page, /from "\.\/latest-episode\.json"/);
  assert.match(episode.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(episode.youtube_url, /^https:\/\/youtube\.com\/watch\?v=/);
  assert.match(layout, /metadataBase: new URL\("https:\/\/distomostech\.com"\)/);
  await access(new URL("../public/og.png", import.meta.url));
  await access(new URL("../public/favicon.svg", import.meta.url));
});
