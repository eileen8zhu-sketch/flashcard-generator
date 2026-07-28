# Flashcard Generator

A full-stack web app that turns pasted text, like notes, articles, or textbook excerpts, into study flashcards using the Claude API. Users review and edit each generated card before saving it to a deck, then study it with click-to-flip cards that track right and wrong answers.

Started as a tool to study for my own classes faster. Built out as a full-stack project applying LLM integration, API design, and persistent storage.

<img width="1435" height="673" alt="Screenshot" src="https://github.com/user-attachments/assets/2bc2610e-b7b2-44f2-93ad-e4970e8107a8" />

## Features

- Generate flashcards from any pasted text via the Claude API
- Structured prompt engineering: model output is constrained to a strict JSON schema, then parsed and validated server-side
- Full review and edit step before saving, so no card is stored without user approval
- Browse all saved decks from a dedicated page
- Study mode with click-to-flip cards and per-card right/wrong tracking, laying the groundwork for spaced repetition
- Persistent storage of decks and cards via SQLite
- Type-safe throughout, using TypeScript on both frontend and API routes

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Backend | Next.js API routes (Node.js) |
| AI | Anthropic Claude API |
| Database | SQLite (`better-sqlite3`) |

Next.js API routes avoid standing up a separate backend service for a project this size. SQLite removes database setup friction during development, and the schema is small enough to migrate to Postgres for production later.

## Architecture

- User pastes text into the frontend and requests flashcards
- Frontend sends a POST request to `/api/generate`, which calls the Claude API
- Claude returns flashcards as structured JSON, parsed and shown in a review UI
- On save, the frontend sends the approved cards to `/api/cards`, which writes them to SQLite (`decks` and `cards` tables)
- The `/decks` page lists saved decks by querying `/api/cards`
- Selecting a deck opens `/decks/[id]/study`, which fetches its cards from `/api/decks/[id]`
- Marking a card right or wrong sends a request to `/api/cards/[id]/review`, which updates that card's tracked counts in SQLite

## Setup

1. **Install dependencies**

   Open a terminal in this folder and run:

npm install


2. **Add your API key**

   Copy `.env.local.example` to a new file called `.env.local`:

cp .env.local.example .env.local


   Open `.env.local` and paste in your real Anthropic API key from console.anthropic.com.

3. **Run it**

npm run dev


   Open [http://localhost:3000](http://localhost:3000) in your browser.

That's it. SQLite creates a `flashcards.db` file in this folder automatically the first time you save a deck, so no separate database setup is needed.

## How it works

- `app/page.tsx`: the homepage, with a textarea for source text, generate button, editable card review list, and save button
- `app/decks/page.tsx`: lists all saved decks
- `app/decks/[id]/study/page.tsx`: study mode, click a card to flip it, then mark it right or wrong
- `app/api/generate/route.ts`: sends your text to Claude, asks for a JSON array of Q/A pairs, and parses the response
- `app/api/cards/route.ts`: saves a deck and its cards to SQLite, and lists saved decks
- `app/api/decks/[id]/route.ts`: fetches a single deck and all of its cards
- `app/api/cards/[id]/review/route.ts`: records a right or wrong answer for a card
- `lib/db.ts`: SQLite connection, table setup, and migrations, all run automatically on first use

## What's next

- Spaced repetition scheduling (SM-2 algorithm) using the right/wrong data already being tracked
- File upload ingestion, generating flashcards from PDFs and slide decks
- Deploy to Vercel with a hosted Postgres database, migrating off local SQLite

## Troubleshooting

- **"Failed to generate flashcards"**: check that `ANTHROPIC_API_KEY` is set in `.env.local` and that the account has available billing credit.
- **Port 3000 already in use**: run `npm run dev -- -p 3001` to use a different port.

---

Eileen Zhu · [GitHub](https://github.com/eileen8zhu-sketch)
