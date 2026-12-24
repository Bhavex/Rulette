# Rulette: notes for coding agents (Codex, Claude Code)

Rulette is a phone-first web app for The Future Fair hackathon (the deadline was extended; the showcase is in January 2027). One photo of a table becomes a new physical game; the phone then lies face-up and referees the game by voice. Read `README.md` for the product.

## Commands

- `npm run dev` starts the app on port 3000. It needs `OPENAI_API_KEY`; set `TM_DEMO=1` for demo mode.
- `npm run models` lists the models the key can call and checks the `TM_*_MODEL` settings.
- `npm run build` must pass before every push.
- `npx tsc --noEmit` and `npx eslint .` must both be clean. GitHub Actions runs both plus the build on every push.

## Where things live

| Path | What it does | Owner |
| --- | --- | --- |
| `lib/prompts.ts` | Scan, game and referee prompts; rounds per length | Adya |
| `lib/examples.ts` | Few-shot example games fed to the generator | Adya |
| `lib/schemas.ts` | Strict JSON schemas for structured outputs | Adya |
| `lib/guard.ts` | Per-IP rate limits and request checks for every AI route; call it first in each route | Shared |
| `lib/ai.ts` | OpenAI client, model IDs from env (defaults in `lib/models.json`), demo-mode switch, error messages | Adya |
| `app/api/*` | `scan`, `generate` (streams JSON text), `referee`, `transcribe`, `speak`, `status` | Adya |
| `lib/sampleGames.ts` | Demo table, 3 backup games, canned rulings | Adya |
| `components/Rulette.tsx` | The whole flow and its state: home, scanning, pieces, setup, reveal, play, end | Bhavishya |
| `components/PlayScreen.tsx` | Face-up play screen: scoreboard, hold-to-ask mic, Snap to settle, twists | Bhavishya |
| `components/RuleCard.tsx`, `EndScreen.tsx`, `ui.tsx` | Rule card, winner screen, shared UI | Bhavishya |
| `lib/client/gameCard.ts` | Draws the shareable 1080 × 1920 game card on a canvas | Bhavishya |
| `lib/client/voice.ts` | Recording; spoken answers via OpenAI (phone voice only in demo mode) | Shared |
| `app/globals.css` | Theme colours, fonts, animations | Bhavishya |

## Rules for any change

1. The core is five features: scan + confirm, setup, game generator, referee with Snap to settle, scoreboard + winner card. Around them sit the Deck side, crew and history, sound and haptics, referee styles and party modes. Do not add features unless the person asking says so.
2. The OpenAI API key is used only in `app/api/*` on the server. Never send it to the browser, log it or commit it.
3. In generated games, any scoring moment or dispute can be settled by a photo taken at that moment (Snap to settle), and players tap points onto the phone's scoreboard; objects are never the score. Results are physical states (on or off, up or fallen, face up or down, touching or not, how many). Rules are written in everyday words that a first-time player understands in one read; edge cases go in `whatIf`, not in the rules. Keep that rule in `lib/prompts.ts`.
4. Model IDs come from environment variables (`TM_*`), never hard-coded in routes.
5. Demo mode must keep working: it is the offline backup for the showcase.
6. Phone first: test at 390 px wide; tap targets at least 44 px; the play screen must be readable from across a table.
7. Match the existing style: TypeScript, Tailwind classes, small components, and no code comments.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
