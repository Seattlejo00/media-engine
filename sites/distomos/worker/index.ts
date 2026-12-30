/** Cloudflare Worker entry point for the Distomos site. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

import { dashboard, events, pages, reply, today } from "./analytics";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const origins = ["https://distomostech.com", "https://www.distomostech.com"];

async function collect(request: Request, url: URL, db: D1Database) {
  if (request.method !== "POST") return reply("Method not allowed", 405);
  if (!origins.includes(url.origin) || request.headers.get("Origin") !== url.origin) {
    return reply("Forbidden", 403);
  }
  if (url.search || request.headers.get("Content-Type") !== "application/json" || !request.body) {
    return reply("Bad request", 400);
  }
  const limit = 128;
  if (Number(request.headers.get("Content-Length")) > limit) return reply("Too large", 413);
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > limit) {
      void reader.cancel();
      return reply("Too large", 413);
    }
    bytes.set(value, size);
    size += value.length;
  }
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return reply("Bad request", 400);
  }
  if (!pages.includes(data?.page) || !events.includes(data.event) || Object.keys(data).length !== 2) {
    return reply("Bad request", 400);
  }
  await db.prepare(`INSERT INTO daily_analytics (day, page, event) VALUES (?, ?, ?)
    ON CONFLICT(day, page, event) DO UPDATE SET count = count + 1`)
    .bind(today(), data.page, data.event).run();
  return reply(null, 204);
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/analytics" || url.pathname === "/api/analytics") {
      try {
        return url.pathname === "/analytics"
          ? await dashboard(request, env.DB)
          : await collect(request, url, env.DB);
      } catch {
        return reply("Unavailable", 503);
      }
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    return handler.fetch(request, env, ctx);
  },
};

export default worker;
