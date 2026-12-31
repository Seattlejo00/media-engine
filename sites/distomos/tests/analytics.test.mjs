import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import vm from "node:vm";
import worker from "../dist/server/index.js";

const origin = "https://distomostech.com";
const articles = ["/scriptrunner-cloud/case-study", "/scriptrunner-cloud/lessons"];
const emailHeader = "oai-authenticated-user-email";

test("worker aggregates only valid events and restricts the 30-day report", async (t) => {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(await readFile(new URL("../dist/.openai/drizzle/0000_swift_mongoose.sql", import.meta.url), "utf8"));
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return { bind: (...args) => ({
        run: () => statement.run(...args),
        all: () => ({ results: statement.all(...args) }),
      }) };
    },
  };
  const post = (body, host = origin, source = host) => worker.fetch(new Request(host + "/api/analytics", {
    method: "POST", headers: { Origin: source, "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }), { DB });
  const report = (headers) => worker.fetch(new Request(origin + "/analytics", { headers }), { DB });
  const view = { page: "/", event: "page-view" };
  assert.equal((await post(view)).status, 204);
  assert.equal((await post(view, "https://www.distomostech.com")).status, 204);
  assert.equal((await post(view, "https://preview.example")).status, 403);
  assert.equal((await post(view, origin, "https://other.example")).status, 403);
  assert.equal((await post("x".repeat(129))).status, 413);
  for (const invalid of ["{", null, { ...view, page: "/analytics" }, { ...view, page: "/?x" },
    { ...view, event: "unknown" }, { ...view, extra: true }]) {
    assert.equal((await post(invalid)).status, 400);
  }
  assert.deepEqual(sqlite.prepare("SELECT count FROM daily_analytics").all().map(r => r.count), [2]);
  for (const page of articles) {
    assert.equal((await post({ ...view, page })).status, 204);
  }
  assert.equal((await post({ ...view, page: "/unknown" })).status, 400);
  sqlite.exec("INSERT INTO daily_analytics VALUES ('2000-01-01','/','page-view',999)");
  const anonymous = await report();
  assert.match(await anonymous.text(), /signin-with-chatgpt\?return_to=%2Fanalytics/);
  const denied = await report({ [emailHeader]: "other@example.org" });
  assert.equal(denied.status, 403);
  const owner = await report({ [emailHeader]: "JAMES@DISTOMOSTECH.COM" });
  for (const response of [anonymous, denied, owner]) {
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
  }
  assert.equal(owner.status, 200);
  const html = await owner.text();
  assert.match(html, /Total<\/th><td>4<\/td>/);
  for (const page of articles) assert.ok(html.includes(`<th scope="row">${page}</th><td>1</td>`));
  assert.equal(html.match(/\d{4}-\d{2}-\d{2}/g).length, 30);
  assert.doesNotMatch(html, /@|analytics\.js|999/);
});

test("script deduplicates navigation and captures both CTA click types", async () => {
  const script = await readFile(new URL("../dist/client/analytics.js", import.meta.url), "utf8");
  const location = { hostname: "localhost", pathname: "/" };
  const handlers = {};
  const pages = await readFile(new URL("../build/analytics-pages.json", import.meta.url), "utf8");
  const target = { currentScript: { dataset: { pages } }, addEventListener(name, fn) { handlers[name] = fn; } };
  const history = { pushState() {}, replaceState() {} };
  const sent = [];
  const context = vm.createContext({ window: target, document: target, location, history,
    fetch: async (url, options) => sent.push([url, options]) });
  vm.runInContext(script, context);
  assert.equal(sent.length, 0);
  location.hostname = "distomostech.com";
  vm.runInContext(script, context);
  vm.runInContext(script, context);
  handlers.pageshow({});
  history.replaceState();
  location.pathname = "/business";
  history.pushState();
  history.replaceState();
  location.pathname = "/scriptrunner-cloud";
  handlers.popstate();
  location.pathname = "/business";
  handlers["distomos:navigation"]();
  handlers["distomos:navigation"]();
  location.pathname = "/scriptrunner-cloud";
  handlers["distomos:navigation"]();
  const click = (type, button, textContent) =>
    handlers[type]({ type, button, target: { closest: () => ({ textContent }) } });
  click("click", 0, " Get a free 5-script risk report ");
  click("auxclick", 1, "Ask questions without sending code");
  click("auxclick", 2, "Ask questions without sending code");
  for (const page of articles) {
    location.pathname = page;
    history.pushState();
    handlers["distomos:navigation"]();
  }
  location.pathname = "/analytics";
  history.pushState();
  assert.deepEqual(sent.map(([url, options]) => {
    assert.equal(url, "/api/analytics");
    assert.equal(options.credentials, "omit");
    assert.equal(options.referrerPolicy, "same-origin");
    const { event, page } = JSON.parse(options.body);
    return [event, page];
  }), [
    ["page-view", "/"], ["page-view", "/business"], ["page-view", "/scriptrunner-cloud"],
    ["page-view", "/business"], ["page-view", "/scriptrunner-cloud"],
    ["cta-free-risk-report", "/scriptrunner-cloud"], ["cta-no-code-questions", "/scriptrunner-cloud"],
    ...articles.map(page => ["page-view", page]),
  ]);
});
