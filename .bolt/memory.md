# Project memory

## Product intent & audience

- App includes an AI "Cognitive Tutor" — an AI chat drawer/page backed by API routes `/api/ai-cognitive` and `/api/ai-instinct` (`ai-instinct` forwards to `ai-cognitive`).
- Tutor responses use a chat renderer (`src/components/ai/MathRenderer.tsx`) supporting Markdown, math, code, lists, tables.
- Fallback template/static response engine exists for when no Gemini API key is configured or the API call fails; it must keep working so the drawer never breaks.
- User works feature-by-feature and scopes changes narrowly (e.g., "do not modify any other pages or features").

## Brand personality & voice

- No explicit brand voice info yet; assistant tone in UI appears educational/tutor-like (inferred from "Cognitive Tutor" naming).

## Visual design & UX direction

- Chat UI has light and dark modes; user bubbles use an indigo gradient background with white text; assistant bubble uses light text in dark mode.
- Inner Markdown renderer must inherit bubble text color rather than hard-coding `text-slate-900 dark:text-white`, to preserve full contrast in user bubbles.
- Gemini/Markdown tables render as styled tables (header row, borders, zebra striping) — never raw pipe `| :--- |` output; renderer has custom inline parsing for bold, italics, code, lists, headings, quotes, math.
- Clean, readable formatted output in both themes is a quality bar for this chat UI.

## Decisions, constraints & rationale

- Gemini integration (`/api/ai-cognitive`): uses current model names `gemini-2.5-flash` then `gemini-2.0-flash` — older model names are retired and fail; model fallback chain on failure.
- Reads text from all response parts (thinking-mode responses can place text in later parts, not just the first).
- `maxOutputTokens` raised; thinking budget disabled on 2.5 to avoid thinking tokens consuming the output cap and yielding empty replies.
- System prompt explicitly instructs Gemini to use standard Markdown tables and avoid stray pipe characters, matching renderer capabilities.
- Project TypeScript target does not support the regex `/s` flag — avoid it.
- Long-running sandbox commands (typecheck etc.) get cut off; workaround is running them in the background and reading output.

## Open questions & assumptions

- Assumed Gemini key lives in environment variables (exact var name not yet recorded in memory; no secrets stored here).
- `/api/ai-instinct` behavior beyond forwarding to `ai-cognitive` is not yet explored.
- Whether other surfaces reuse `MathRenderer` (and thus inherit the contrast/table fixes) is unverified.