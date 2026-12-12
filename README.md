# Table Master

**Empty your pockets. Table Master invents the game.**

Table Master is an AI referee that can see the table. Take one photo of whatever is lying around (coins, keys, a cup, a pen) and it invents a brand-new physical game in seconds. Then the phone lies face-up in the middle of the table and runs the game by voice: it answers rules questions, drops twist cards between rounds, and settles close calls by looking at a photo of the table.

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

Open http://localhost:3000. Put your OpenAI API key in `.env.local` as `OPENAI_API_KEY`. Without a key the app runs in **demo mode**: it uses three pre-made games and canned referee answers, and shows a "Demo mode" badge. Demo mode is also the offline backup for the showcase.

The microphone and camera need HTTPS on a phone, so test on a Vercel preview deployment rather than your laptop's local IP.

## Configuration

| Variable | Default | What it does |
| --- | --- | --- |
| `OPENAI_API_KEY` | none | Turns on live AI. Server only; never commit it. |
| `TM_VISION_MODEL` | `gpt-6.1-terra` | Reads the table photo and Snap to settle photos |
| `TM_GAME_MODEL` | `gpt-6.1-terra` | Invents the game (structured output, streamed) |
| `TM_REFEREE_MODEL` | `gpt-6.1-terra` | Answers rules questions |
| `TM_TRANSCRIBE_MODEL` | `gpt-transcribe` | Speech to text for the mic |
| `TM_SPEECH_MODEL` | `gpt-4o-mini-tts` | Text to speech; falls back to the browser's voice if it fails |
| `TM_VOICE` | `marin` | Referee voice |
| `TM_DEMO` | `0` | Set to `1` to force demo mode even with a key |

## Deploy

Import the repo in Vercel, add `OPENAI_API_KEY` under Project Settings → Environment Variables, and deploy. Set a monthly spending cap on the OpenAI account before the showcase.

## Built with

Next.js, Tailwind CSS and the OpenAI API (Responses API with structured outputs, vision, speech-to-text and text-to-speech). Code written with Codex and Claude.
