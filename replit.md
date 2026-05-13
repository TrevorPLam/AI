# Lumina

Lumina is a premium AI chat app — a dark, sleek interface for conversing with GPT-5.4 that competes directly with ChatGPT and Claude.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/chat-app run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — set via Replit AI Integrations

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS, wouter routing, TanStack Query
- API: Express 5 with streaming SSE for chat
- AI: GPT-5.4 via Replit OpenAI AI Integration (no API key needed)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/conversations.ts` + `messages.ts` — DB tables
- `artifacts/api-server/src/routes/openai/index.ts` — Chat + image + voice routes
- `artifacts/chat-app/src/` — React frontend
- `lib/integrations-openai-ai-server/` — OpenAI SDK client + audio/image/batch utils
- `lib/integrations-openai-ai-react/` — React hooks for voice

## Architecture decisions

- SSE streaming for chat responses — uses raw `fetch` + `ReadableStream` on client since Orval can't generate typed hooks for SSE
- Conversations and messages stored in Postgres; cascade delete removes messages when conversation is deleted
- GPT-5.4 model (latest, most capable) with 8192 max completion tokens
- Audio body limit raised to 50MB to support voice message uploads
- OpenAI integration uses Replit AI Integrations proxy — no user API key needed, billed to Replit credits

## Product

- Multi-conversation chat with persistent history sidebar
- Real-time streaming token-by-token responses (like ChatGPT)
- Create, switch, and delete conversations
- Beautiful dark "terminal" aesthetic with cyan accent color
- Markdown rendering for assistant responses via @tailwindcss/typography
- Shift+Enter for newlines, Enter to send
- Voice chat endpoint available at `/api/openai/conversations/:id/voice-messages`
- Image generation endpoint at `/api/openai/generate-image`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Re-run `pnpm --filter @workspace/api-spec run codegen` after every OpenAPI spec change
- SSE streaming endpoints cannot use generated React Query hooks — use raw `fetch` + `ReadableStream`
- Voice messages require ffmpeg-compatible audio format; `ensureCompatibleFormat()` handles conversion
- `gpt-5.4` does not support `temperature` parameter (always 1); use `max_completion_tokens` not `max_tokens`
