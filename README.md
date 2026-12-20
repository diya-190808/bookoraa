# Bookora: AI-powered smart library kiosk

**Every reader's next chapter.**

Built for **Blind Build 2026** (The Fable Club, VIT Chennai).

| Drawn brief | |
|---|---|
| **Dataset** | Library books and borrowing (catalogue of 220 books + Seattle Public Library checkouts) |
| **User** | Library volunteer |
| **Format** | Kiosk app |

## The idea

A library volunteer helps visitors all day. Visitors rarely know exact titles: they remember half a title, an author, or just "a Tamil historical novel". Bookora is a touch-friendly kiosk screen that lets a volunteer describe what a visitor wants in plain words and instantly get matching books, with a one-line reason the volunteer can say aloud.

The catalogue covers **Tamil, English and Hindi**, so Bookora is designed around a multilingual library.

## What works now

- Animated welcome screen with large, high-contrast text for kiosk screens
- **AI Librarian**: the volunteer types a free-text request; Gemini picks up to 3 books **only from the supplied catalogue** and explains each pick in one sentence
- Reliable fallback: if the AI is unreachable, simple keyword matching over the same local catalogue keeps the kiosk working
- Search by title, author or genre, plus language filters
- Book detail cards (language, genre, audience, reading level, original language, first-published year)

## How the data is used

- `data/catalogue.csv` (220 books) is the core of the app. It is read on the server and powers search, filters, detail cards and the AI's candidate list.
- The AI receives the catalogue and may only return `book_id`s that exist in it. Any ID not in the catalogue is discarded, so it cannot invent books.
- `data/seattle_titles.csv` and `data/seattle_checkouts_monthly.csv` are real Seattle Public Library checkouts (Jan 2024 to Aug 2026). Indian libraries do not publish loan records, so these are used as **reference borrowing trends only** and will always be labelled as Seattle data, never as this library's own borrowing.

## Honest data notes

- Seattle data covers only children's and teen titles, and only English titles match the catalogue. A missing value means "no match", not "never borrowed".
- The dataset has no real stock, availability, prices or student records, so none are shown as real.

## AI component

Google Gemini (via `@google/genai`) is called from a server-side API route (`src/app/api/assistant/route.ts`). The API key is stored in `.env.local` and is never committed.

## Tech stack

Next.js, React, TypeScript, Tailwind CSS, Framer Motion, PapaParse, Google Gemini API.

## Run locally

```bash
npm install
# create .env.local containing:  GEMINI_API_KEY=your_key_here
npm run dev
```

Open http://localhost:3000

## Roadmap

- Reading Ladder: a 3-step path of books for a visitor to grow from one language to another
- Simulated borrow and return flow with demo students (fictional demo data only)
- Seattle borrowing-trend charts

## Credits

- Catalogue: The Fable Club (CC BY 4.0)
- Checkouts: City of Seattle Open Data, published by Seattle Public Library
