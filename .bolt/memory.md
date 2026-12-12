# Project memory

## Product intent & audience

- App includes an AI "Cognitive Tutor" — an AI chat drawer (`src/components/ai/AiCognitiveDrawer.tsx`) and standalone page (`src/app/ai-cognitive/page.tsx`), both backed by `/api/ai-cognitive` (`/api/ai-instinct` forwards to it).
- Tutor responses render via `src/components/ai/MathRenderer.tsx` (Markdown, math, code, lists, tables).
- Fallback template engine (`src/lib/ai/fallback-engine.ts`) serves offline templates when no key or on Gemini failure; chat drawer sends `targetUniversity` (defaults to "Universitas Indonesia - Pendidikan Dokter") with every request.
- User works feature-by-feature and scopes changes narrowly.

## Brand personality & voice

- Assistant tone is educational/tutor-like (inferred from "Cognitive Tutor" naming); UI copy is Indonesian in places (e.g., "Salin", "Analisis Target & Peluang Lolos").

## Visual design & UX direction

- Light and dark modes; user bubbles use an indigo gradient with white text; assistant bubble uses light text in dark mode.
- Inner Markdown renderer must inherit bubble text color rather than hard-coding `text-slate-900 dark:text-white`.
- Light-mode readability bar: avoid faint text — timestamp rows in user bubbles must be full white (not `text-indigo-100`); assistant metadata darkened to slate-500; tables render styled (header row, borders, zebra striping), never raw pipe output.
- Fallback/template replies now show an amber "offline template" badge in both chat surfaces so they're never mistaken for live AI answers.

## Decisions, constraints & rationale

- Gemini key lookup order in `/api/ai-cognitive`: `x-gemini-api-key` header → body `apiKey` → env `GEMINI_API_KEY` → `NEXT_PUBLIC_GEMINI_API_KEY` → `GOOGLE_API_KEY`. Sandbox has no `.env` (only `.env.example`); key must be set in env or entered via the key icon in the chat header. Never store key values in memory.
- Model chain: `gemini-2.5-flash` → `gemini-2.0-flash`; older names retired. Reads text from all response parts (thinking-mode text can be in later parts). Thinking budget disabled on 2.5 to avoid empty replies. `maxOutputTokens` raised.
- No silent fallbacks: route logs a warning when no key is found, logs failing model/HTTP status/body on error, logs `[AI Cognitive] SUCCESS via <model>` on success, and returns an `errorStatus` field (added in `src/types/ai.ts`) with fallback responses; drawer logs fallback reason to console.
- Fallback router fix: PTN "Target Analysis" template only triggers on genuine PTN/score questions; generic prompts route to a general academic handler echoing the user's question (previously `targetUniversity` presence hijacked all fallback replies).
- TypeScript target lacks regex `/s` flag — avoid it.
- Long-running sandbox commands get cut off; run in background and read output.

## Open questions & assumptions

- Live Gemini round-trip unverified in sandbox (no key); verification method: set `GEMINI_API_KEY`, send a message, confirm server log `SUCCESS via gemini-2.5-flash`.
- `/api/ai-instinct` behavior beyond forwarding is unexplored.
- Whether other surfaces reuse `MathRenderer` (inheriting contrast/table fixes) is unverified.