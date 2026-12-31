(() => {
  if (!["distomostech.com", "www.distomostech.com"].includes(location.hostname)
      || window.distomosAnalyticsLoaded) return;
  window.distomosAnalyticsLoaded = true;

  const pages = new Set(JSON.parse(document.currentScript?.dataset.pages || "[]"));
  const actions = new Map([
    ["Get a free 5-script risk report", "cta-free-risk-report"],
    ["Ask questions without sending code", "cta-no-code-questions"],
  ]);

  function send(event) {
    const page = location.pathname;
    if (!pages.has(page)) return;
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, event }),
      credentials: "omit",
      referrerPolicy: "same-origin",
      mode: "same-origin",
      keepalive: true,
    }).catch(() => {});
  }

  let lastPath;
  function view() {
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    send("page-view");
  }

  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      view();
      return result;
    };
  }
  window.addEventListener("popstate", view);
  window.addEventListener("distomos:navigation", view);
  if (window.navigation && typeof window.navigation.addEventListener === "function") {
    window.navigation.addEventListener("currententrychange", view);
  }
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) lastPath = undefined;
    view();
  });

  function click(event) {
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const control = event.target.closest?.("a, button");
    const action = actions.get(control?.textContent.trim().replace(/\s+/g, " "));
    if (action) send(action);
  }
  document.addEventListener("click", click, true);
  document.addEventListener("auxclick", click, true);

  const submissions = new Set();
  window.addEventListener("message", (event) => {
    if (event.origin !== "https://tally.so") return;
    const frames = Array.from(document.querySelectorAll(".risk-form-embed"));
    if (!frames.some((frame) => frame.contentWindow === event.source)) return;
    let data = event.data;
    try {
      if (typeof data === "string") data = JSON.parse(data);
    } catch {
      return;
    }
    if (!data || data.event !== "Tally.FormSubmitted" || data.payload?.formId !== "8NGRll") return;
    const id = data.payload.id;
    if (id) {
      if (submissions.has(id)) return;
      submissions.add(id);
    }
    // Count the submission only; never send form answers to analytics.
    send("risk-report-submitted");
  });

  view();
})();
