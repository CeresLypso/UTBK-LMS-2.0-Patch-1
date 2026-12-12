# Project memory

## Product intent & audience

- App includes an AI "Cognitive Tutor" — an AI chat drawer (`src/components/ai/AiCognitiveDrawer.tsx`) and standalone page (`src/app/ai-cognitive/page.tsx`), both backed by `/api/ai-cognitive` (`/api/ai-instinct` forwards to it).
- Tutor responses render via `src/components/ai/MathRenderer.tsx` (Markdown, math, code, lists, tables).
- Fallback template engine (`src/lib/ai/fallback-engine.ts`) serves offline templates when no key or on Gemini failure; chat surfaces send `targetUniversity` (defaults to "Universitas Indonesia - Pendidikan Dokter").
- User works feature-by-feature and scopes changes narrowly.

## Brand personality & voice

- Assistant tone is educational/tutor-like (inferred from "Cognitive Tutor" naming); UI copy is Indonesian in places (e.g., "Salin", "Analisis Target & Peluang Lolos", template warning message).

## Visual design & UX direction

- Light and dark modes; user bubbles use an indigo gradient with white text; assistant bubble uses light text in dark mode.
- Inner Markdown renderer must inherit bubble text color rather than hard-coding `text-slate-900 dark:text-white`.
- Light-mode readability bar: avoid faint text — timestamp rows in user bubbles must be full white; assistant metadata darkened to slate-500; tables render styled (header row, borders, zebra striping), never raw pipe output.
- Fallback/template replies show an amber "offline template" badge in both chat surfaces, plus a follow-up assistant message stating the answer is an offline template (not Gemini) with the exact failure reason.

## Decisions, constraints & rationale

- Gemini key lookup order in `/api/ai-cognitive`: `x-gemini-api-key` header → body `apiKey` → env `GEMINI_API_KEY` → `NEXT_PUBLIC_GEMINI_API_KEY` → `GOOGLE_API_KEY`. UI key-icon key is sent in both header and body; route reads header first. Sandbox has no `.env` (only `.env.example`). Never store key values in memory; client logs only key length + first 6 chars.
- Model chain: `gemini-2.5-flash` → `gemini-2.0-flash`. Reads text from all response parts (thinking-mode text can be in later parts). Thinking budget disabled on 2.5 to avoid empty replies. `maxOutputTokens` raised.
- No silent fallbacks (hardened this turn): every failure path builds `lastErrorDetail` — non-200s include HTTP status + first 200 chars of Gemini error body; 200-with-empty-text includes `finishReason`/`blockReason` + payload snippet; network errors include message + hint that the environment may block outbound calls. Detail is returned in `errorStatus` (src/types/ai.ts) with the key source used. Route logs warnings, failing model/status/body, and `SUCCESS via <model>`.
- Known likely causes of "template despite connected key": all Gemini attempts failing with the reason previously discarded (generic `GEMINI_FAILED`), sandbox/preview blocking outbound requests to `generativelanguage.googleapis.com`, or stale server process — Next.js reads `process.env` once at start, so env changes require a dev-server restart.
- Fallback router: PTN "Target Analysis" template only triggers on genuine PTN/score questions; generic prompts route to a general academic handler echoing the user's question (previously `targetUniversity` presence hijacked all fallback replies).
- Scope discipline: user explicitly restricts file changes per task ("do not modify files outside this scope") — respect exactly.
- TypeScript target lacks regex `/s` flag — avoid it.
- Long-running sandbox commands get cut off; run in background and read output.

## Open questions & assumptions

- Live Gemini round-trip still unverified (no key); after this fix, verification: send a message and check console for `SUCCESS via gemini-2.5-flash` or a `[AI Cognitive] TEMPLATE RESPONSE... Last error:` line revealing the exact cause (HTTP status, error snippet, key source).
- Whether the preview environment actually blocks outbound calls to Google's API is unconfirmed (suspected from error patterns).
- `/api/ai-instinct` behavior beyond forwarding is unexplored.
- Whether other surfaces reuse `MathRenderer` (inheriting contrast/table fixes) is unverified.