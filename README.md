# Rulette

**Empty your pockets. Rulette invents the game.**

Rulette is an AI referee that can see the table. Take one photo of whatever is lying around (coins, keys, a cup, a pen) and it invents a brand-new physical game in seconds. Then the phone lies face-up in the middle of the table and runs the game by voice: it answers rules questions, drops twist cards between rounds, and settles close calls by looking at a photo of the table.

Built by Bhavishya Puri and Adya Mohanka for **The Future Fair** (OpenAI Student Collective × VIT Vellore, December 2026), Future of Creativity & Entertainment track.

## How it plays

1. **Scan the table.** One photo. The AI lists the objects it can use and leaves out anything unsafe.
2. **Set up.** Add 2 to 6 players, pick 5, 10 or 15 minutes, and a mood: competitive or chaotic.
3. **Meet your game.** The rule card streams in and is read aloud: name, setup, up to 5 rules, how to win.
4. **Play.** Hold the mic to ask the referee anything. Tap **Snap to settle** to photograph a close call. Tap points onto the scoreboard. Twist cards arrive between rounds.
5. **Crown the winner.** A shareable game card with the table photo, rules, scores and a QR code to play.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Put a free Groq key in `.env.local` as `GROQ_API_KEY` (console.groq.com, no card needed) or an OpenAI key as `OPENAI_API_KEY`. Without a key the app runs in **demo mode**: it uses three pre-made games and canned referee answers, and shows a "Demo mode" badge. Demo mode is also the offline backup for the showcase.

The microphone and camera need HTTPS on a phone, so test on a Vercel preview deployment rather than your laptop's local IP.

## Configuration

| Variable | Default | What it does |
| --- | --- | --- |
| `TM_PROVIDER` | auto | `groq` or `openai`. Auto picks OpenAI if its key is set, else Groq, else demo mode |
| `GROQ_API_KEY` | none | Free live AI on Groq. Server only; never commit it. |
| `OPENAI_API_KEY` | none | Live AI on OpenAI. Server only; never commit it. |
| `TM_VISION_MODEL` | `qwen/qwen3.8-27b` on Groq, `gpt-6.1-terra` on OpenAI | Reads the table photo and Snap to settle photos |
| `TM_GAME_MODEL` | same as above | Invents the game (structured output, streamed) |
| `TM_REFEREE_MODEL` | same as above | Answers rules questions |
| `TM_TRANSCRIBE_MODEL` | `whisper-large-v3-turbo` on Groq, `gpt-transcribe` on OpenAI | Speech to text for the mic |
| `TM_SPEECH_MODEL` | `gpt-4o-mini-tts` | Text to speech, OpenAI only. On Groq the phone's own voice reads the answers |
| `TM_VOICE` | `marin` | Referee voice, OpenAI only |
| `TM_DEMO` | `0` | Set to `1` to force demo mode even with a key |
| `NEXT_PUBLIC_SITE_URL` | none | Public URL the game card's QR code points to, e.g. `https://rulette.vercel.app`. Read at build time. On Vercel it falls back to the production domain; on localhost with neither set, the card has no QR code |

## Deploy

Import the repo in Vercel, add `TM_PROVIDER`, `NEXT_PUBLIC_SITE_URL` and `GROQ_API_KEY` (or `OPENAI_API_KEY`) under Project Settings → Environment Variables, and deploy. If you use OpenAI, set a monthly spending cap on the account first.

## Built with

Next.js, Tailwind CSS, and either Groq (free tier) or the OpenAI API for structured outputs, vision, speech-to-text and text-to-speech. Code written with Codex and Claude.
