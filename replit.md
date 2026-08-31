# Telegram Support Inbox

An always-on Telegram relay that forwards user messages to the operator and routes Telegram replies back to the original user.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Telegram is connected through the Replit Telegram connector; the API server long-polls updates and sends operator replies through the authenticated proxy.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod 3, `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/telegram-support-inbox` — the Relay web artifact: a 3D marketing landing page at `/` and the operator console at `/inbox`. The relay does not depend on either.
- Accounts use Clerk (`/sign-in`, `/sign-up`). Signed-out visitors get the landing page; signed-in ones are redirected from `/` to `/inbox`. Signing in is not the same as being let in: the relay is single-tenant, so `/api/support/*` runs `requireAuth` **and** `requireOperator`. The first account to reach the console claims it (a permanent row in `relay_console_claim`) and is added to the `relay_operators` allowlist; everyone else gets 403 and the "console already claimed" screen. Set `RELAY_OPERATOR_EMAILS` (comma-separated) to override that with a fixed email allowlist. Both are read from the database on every request, so deleting an operator row or editing the allowlist revokes access immediately — but deleting the claim row is what would reopen claiming. `/api/support/access` is auth-only (above the operator guard) so the UI can render the refusal screen; `/api/healthz` stays public. The Telegram poller runs on server start, so messages keep arriving with nobody signed in.
- `artifacts/api-server/src/routes/support.ts` — Telegram polling, message forwarding, and reply delivery
- `lib/db/src/schema/support.ts` — conversation, message, and Telegram offset tables
- `lib/api-spec/openapi.yaml` — source of truth for support API contracts
- `lib/api-client-react/src/generated` — generated query/mutation hooks

## Architecture decisions

- Telegram uses `getUpdates` long polling instead of a webhook so the relay works without a separate public callback endpoint or website.
- Telegram update offsets are persisted in PostgreSQL so the process can restart without replaying already-acknowledged updates.
- Incoming messages are forwarded directly into the operator's Telegram chat, including non-text messages.
- The forwarded Telegram message ID is persisted so an operator's reply can be copied to the original user's chat.
- `/start` sends the bundled welcome GIF and opts that chat into forwarding; messages from chats that have not started are ignored.
- Operator replies are copied as native Telegram messages, preserving custom emoji and other supported Telegram formatting.

## Product

- User messages are forwarded to the configured operator Telegram chat.
- Replying to a forwarded message sends the operator's reply back to the original user.
- The relay runs continuously in the API server background worker.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Set `TELEGRAM_ADMIN_CHAT_ID` to the operator's numeric Telegram chat ID.
- The welcome animation is stored as `artifacts/api-server/assets/welcome.gif` and copied into the server build.
- After changing `lib/api-spec/openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen` before typechecking consumers.
- The shared Zod catalog is v3, so API integer fields are represented as `number` in OpenAPI to keep generated validators compatible.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
