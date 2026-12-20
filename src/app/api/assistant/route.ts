import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { loadCatalogue, type Book } from "@/lib/catalogue";

type Pick = { book_id: string; reason: string };

// Simple keyword matching, used only if the AI is unavailable (no key, quota, offline).
function keywordFallback(request: string, books: Book[]): Pick[] {
  const words = request
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2);
  return books
    .map((b) => {
      const hay =
        `${b.title} ${b.author} ${b.language} ${b.genre} ${b.audience} ${b.reading_level}`.toLowerCase();
      return { b, score: words.filter((w) => hay.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ b }) => ({
      book_id: b.book_id,
      reason: `Matches your request: ${b.genre} in ${b.language}, suggested for ages ${b.reading_level}.`,
    }));
}

export async function POST(req: Request) {
  let request = "";
  try {
    const body = await req.json();
    request = String(body.request ?? "").trim().slice(0, 300);
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!request) {
    return NextResponse.json({ error: "Please type a request" }, { status: 400 });
  }

  const books = loadCatalogue();
  const byId = new Map(books.map((b) => [b.book_id, b]));
  let mode: "ai" | "keyword" = "keyword";
  let picks: Pick[] = [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const catalogueText = books
        .map(
          (b) =>
            `${b.book_id} | ${b.title} | ${b.author} | ${b.language} | ${b.genre} | audience: ${b.audience} | ages: ${b.reading_level}`
        )
        .join("\n");

      const prompt = `You are the AI assistant of Bookora, a library kiosk used by library volunteers.
A volunteer describes what a visitor wants. Choose up to 3 books ONLY from the catalogue below.
Never invent books or book_ids. Understand the request even if it is vague, misspelled, or half a title.
For each pick, write ONE short, friendly sentence the volunteer can say aloud to the visitor explaining why it fits.
If nothing in the catalogue fits, return an empty array.
Return ONLY a JSON array like [{"book_id":"BK0001","reason":"..."}].

CATALOGUE (book_id | title | author | language | genre | audience | ages):
${catalogueText}

VOLUNTEER'S REQUEST: ${request}`;

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0.4 },
      });

      const text = (response.text ?? "[]").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        picks = parsed
          .filter(
            (p: Pick) =>
              p && typeof p.book_id === "string" && byId.has(p.book_id)
          )
          .slice(0, 3)
          .map((p: Pick) => ({
            book_id: p.book_id,
            reason: String(p.reason ?? "").slice(0, 250),
          }));
        mode = "ai";
      }
    } catch (err) {
      console.error("Gemini error, using keyword fallback:", err);
    }
  }

  if (mode === "keyword") {
    picks = keywordFallback(request, books);
  }

  return NextResponse.json({
    mode,
    picks: picks.map((p) => ({ book: byId.get(p.book_id), reason: p.reason })),
  });
}
