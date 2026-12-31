import { globSync, writeFileSync } from "node:fs";

// Only publish literal routes. Dynamic segments could contain visitor data.
const pages = new Set();
for (const file of globSync("**/page.{js,jsx,ts,tsx}", { cwd: "app" })) {
  const segments = file.split("/").slice(0, -1);
  if (segments.some(part => /^[_@]|\[/.test(part))) continue;
  const path = "/" + segments.filter(part => !/^\(.*\)$/.test(part)).join("/");
  if (path !== "/analytics" && !path.startsWith("/api/")) pages.add(path);
}
writeFileSync("build/analytics-pages.json", JSON.stringify([...pages].sort()));
