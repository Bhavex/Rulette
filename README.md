# Rulette

**Empty your pockets. Rulette invents the game.**

**Try it on your phone:** https://rulette-steel.vercel.app (no camera? tap "Use a sample table")

Rulette is an AI referee that can see the table. Take one photo of whatever is lying around (coins, keys, a cup, a pen) and it invents a brand-new physical game in seconds. Then the phone lies face-up in the middle of the table and runs the game by voice: it answers rules questions, drops twist cards between rounds, and settles close calls by looking at a photo of the table.

Built by Bhavishya Puri and Adya Mohanka for **The Future Fair** (OpenAI Student Collective × VIT Vellore, December 2026), Future of Creativity & Entertainment track.

## How it plays

1. **Scan the table.** One photo. The AI lists the objects it can use and leaves out anything unsafe.
2. **Set up.** Add 2 to 6 players, pick 5, 10 or 15 minutes, and a mood: competitive or chaotic.
3. **Pick a game.** Rulette deals three different game ideas for your table. Tap one, or shuffle for new ideas.
4. **Meet your game.** The rule card streams in: how to set up the table first, then up to 5 short rules and how to win.
5. **Play.** Hold the mic to ask the referee anything. Tap **Snap to settle** to photograph a close call. Tap points onto the scoreboard. Twist cards arrive between rounds.
6. **Crown the winner.** A shareable game card with the table photo, rules, scores and a QR code to play.

## Built for a noisy room

- **Menu** on every screen: narration on or off, Offline backup, how it works, restart or end the game.
- **Offline backup** runs ready-made games and built-in referee answers on the phone with no internet.
- **Resume**: a refresh or a closed tab mid-game keeps the game, scores and round.
- If the AI takes too long, the app stops waiting and offers Try again or Offline backup.
- If the referee's voice fails, the phone's own voice reads the answer instead.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Put your OpenAI key in `.env.local` as `OPENAI_API_KEY`. Run `npm run models` to check that the key can call every model Rulette uses.

If the key is missing or rejected, the app shows the error on screen; it never switches to demo mode by itself. Set `TM_DEMO=1` to run **demo mode** on purpose: three pre-made games, sample referee answers and the phone's own voice, with a "Demo mode" badge. Demo mode is the offline backup for the showcase.

The microphone and camera need HTTPS on a phone, so test on a Vercel preview deployment rather than your laptop's local IP.

## Configuration

| Variable | Default | What it does |
| --- | --- | --- |
| `TM_PROVIDER` | `openai` | Only `openai` is supported; any other value shows an error |
| `OPENAI_API_KEY` | none | Required unless `TM_DEMO=1`. Server only; never commit it. |
| `TM_VISION_MODEL` | `gpt-6.1-terra` | Reads the table photo and Snap to settle photos |
| `TM_GAME_MODEL` | same as above | Invents the game (structured output, streamed) |
| `TM_REFEREE_MODEL` | same as above | Answers rules questions |
| `TM_TRANSCRIBE_MODEL` | `gpt-transcribe` | Speech to text for the mic |
| `TM_SPEECH_MODEL` | `gpt-4o-mini-tts` | Text to speech for the referee's voice. If it fails, the phone's own voice reads the answer |
| `TM_VOICE` | `marin` | Referee voice |
| `TM_DEMO` | `0` | Set to `1` for demo mode: no OpenAI calls at all |
| `NEXT_PUBLIC_SITE_URL` | none | Public URL the game card's QR code points to, e.g. `https://rulette.vercel.app`. Read at build time. On Vercel it falls back to the production domain; on localhost with neither set, the card has no QR code |

## Deploy

Import the repo in Vercel, add `TM_PROVIDER=openai`, `OPENAI_API_KEY` and `NEXT_PUBLIC_SITE_URL` under Project Settings → Environment Variables, and deploy. Set a monthly spending cap on the OpenAI account first. After deploying, open `/api/status`: it should say `"provider":"openai"` and `"problem":null`.

## Built with

Next.js, Tailwind CSS, and the OpenAI API for structured outputs, vision, speech-to-text and text-to-speech. Code written with Codex and Claude.
