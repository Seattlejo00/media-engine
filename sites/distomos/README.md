# Distomos site

The Distomos engineering-studio site, built with
[vinext](https://github.com/cloudflare/vinext) and React. The homepage leads
with ScriptRunner Cloud ports and is configured as an OpenAI Sites project.

Read [`AGENTS.md`](AGENTS.md) before changing the app or hosting configuration.
Repository-wide architecture and conventions live in
[`../../context/architecture.md`](../../context/architecture.md) and
[`../../context/coding-style.md`](../../context/coding-style.md).

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
npm run test
npm run lint
```

The project requires Node.js `>=22.13.0` and does not use `wrangler.jsonc`.

## Project shape

- `app/` contains the main page, artwork, metadata, and styling.
- `worker/index.ts` handles the Cloudflare/vinext request surface.
- `.openai/hosting.json` binds D1 as `DB` and leaves R2 disabled.
- `db/schema.ts` defines the daily counters. Sites applies the generated
  migrations in `drizzle/` before deploying the worker.
- `tests/` checks rendered content, metadata, media, and product links.

## First-party analytics

On distomostech.com and www.distomostech.com, `/analytics.js` posts
`page-view`, `cta-free-risk-report`, and `cta-no-code-questions` to
`POST /api/analytics` for all static app pages. The build generates the shared
route list for the browser, collector and dashboard. Dynamic segments are
excluded to avoid recording visitor-specific paths.
D1 stores counts by Denver calendar day, path, and event. No cookies,
visitor IDs, or referrers are used. Counts measure actions, not unique visitors.

Open `/analytics` directly for the last 30 days. The worker checks the
Sites-provided sign-in email against SHA-256 hashes of normalized owner
addresses. Only trust these headers behind Sites Dispatch.
Run `npm test` to build and run the rendered-page and analytics checks.

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm run test`: build and run the rendered-output tests
- `npm run lint`: run ESLint
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
