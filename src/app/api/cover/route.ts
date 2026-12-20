import { NextResponse } from "next/server";

// Remembers lookups while the server is running, so each book is searched only once.
const cache = new Map<string, string | null>();

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// Accept a result only if its title shares the first meaningful word with ours.
function titleLooksRight(wanted: string, found: string) {
  const w = norm(wanted).split(" ").filter((x) => x.length > 2 && x !== "the");
  if (w.length === 0) return true;
  return norm(found).includes(w[0]);
}

async function fromOpenLibrary(title: string, author: string): Promise<string | null> {
  const url =
    `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}` +
    `&author=${encodeURIComponent(author)}&limit=3&fields=cover_i,title`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const data = await res.json();
  const doc = (data.docs ?? []).find(
    (d: { cover_i?: number; title?: string }) => d.cover_i && titleLooksRight(title, d.title ?? "")
  );
  return doc ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null;
}

async function fromGoogleBooks(title: string, author: string): Promise<string | null> {
  const key = process.env.GOOGLE_BOOKS_KEY ? `&key=${process.env.GOOGLE_BOOKS_KEY}` : "";
  const q = `intitle:${title} inauthor:${author}`;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=3${key}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const data = await res.json();
  for (const item of data.items ?? []) {
    const info = item.volumeInfo;
    const img = info?.imageLinks?.thumbnail || info?.imageLinks?.smallThumbnail;
    if (img && titleLooksRight(title, info.title ?? "")) {
      return String(img).replace("http://", "https://");
    }
  }
  return null;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") ?? "").slice(0, 200);
  const author = (searchParams.get("author") ?? "").slice(0, 200);
  if (!title) return NextResponse.json({ url: null });

  const key = `${title}|${author}`.toLowerCase();
  if (cache.has(key)) return NextResponse.json({ url: cache.get(key) });

  let url: string | null = null;
  try {
    url = await fromOpenLibrary(title, author);
  } catch {}
  if (!url) {
    try {
      url = await fromGoogleBooks(title, author);
    } catch {}
  }
  cache.set(key, url);
  return NextResponse.json({ url });
}
