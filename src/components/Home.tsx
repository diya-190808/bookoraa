"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { Book } from "@/lib/catalogue";

/* ---------- Theme: deep emerald library, ivory text, gold accents ---------- */
const GOLD = "#E8B04B";
const IVORY = "#F6EFE0";
const LANG_STYLE: Record<string, { badge: string; cover: string }> = {
  Tamil: { badge: "#F59E0B", cover: "linear-gradient(160deg,#C2410C,#7C2D12)" },
  Hindi: { badge: "#FB7185", cover: "linear-gradient(160deg,#BE123C,#4C0519)" },
  English: { badge: "#2DD4BF", cover: "linear-gradient(160deg,#0F766E,#134E4A)" },
};
const LETTERS = "BOOKORA".split("");

type AiPick = { book: Book; reason: string };

/* ---------- Book cover: real cover when found, designed cover otherwise ---------- */
export function BookCover({ book, big = false }: { book: Book; big?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        fetch(
          `/api/cover?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}`
        )
          .then((r) => r.json())
          .then((d) => {
            if (!cancelled && d.url) setUrl(d.url);
          })
          .catch(() => {});
      },
      { rootMargin: "300px" }
    );
    obs.observe(el);
    return () => {
      cancelled = true;
      obs.disconnect();
    };
  }, [book.title, book.author]);

  const style = LANG_STYLE[book.language] ?? LANG_STYLE.English;

  return (
    <div
      ref={ref}
      className="relative aspect-[2/3] w-full overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
      style={{ background: style.cover }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={`Cover of ${book.title}`}
          className="h-full w-full object-cover"
          onError={() => setUrl(null)}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-between p-4 text-center" style={{ color: IVORY }}>
          <div className="h-1 w-10 rounded" style={{ background: GOLD }} />
          <div>
            <div className={`font-serif font-bold leading-tight ${big ? "text-3xl" : "text-lg"}`}>
              {book.title}
            </div>
            <div className="mx-auto my-3 h-px w-12" style={{ background: GOLD }} />
            <div className={`opacity-90 ${big ? "text-lg" : "text-sm"}`}>{book.author}</div>
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-70">
            {book.language}
          </div>
        </div>
      )}
      {/* book spine shading */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/40 to-transparent" />
    </div>
  );
}

export function LangBadge({ language }: { language: string }) {
  const c = LANG_STYLE[language]?.badge ?? GOLD;
  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0C1B18]"
      style={{ background: c }}
    >
      {language}
    </span>
  );
}

export default function Home({ books }: { books: Book[] }) {
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState("All");
  const [genre, setGenre] = useState("All genres");
  const [selected, setSelected] = useState<Book | null>(null);

  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPicks, setAiPicks] = useState<AiPick[] | null>(null);
  const [aiMode, setAiMode] = useState<"ai" | "keyword" | null>(null);
  const [aiError, setAiError] = useState("");

  const genres = useMemo(
    () => ["All genres", ...Array.from(new Set(books.map((b) => b.genre))).sort()],
    [books]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter(
      (b) =>
        (lang === "All" || b.language === lang) &&
        (genre === "All genres" || b.genre === genre) &&
        (!q ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.genre.toLowerCase().includes(q))
    );
  }, [books, query, lang, genre]);

  async function askLibrarian() {
    if (!aiText.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError("");
    setAiPicks(null);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: aiText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setAiPicks(data.picks);
      setAiMode(data.mode);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="min-h-screen px-5 py-10 md:px-14"
        style={{
          color: IVORY,
          background:
            "radial-gradient(1200px 600px at 50% -10%, #1F5A4C 0%, #0F2A24 45%, #0A1A17 100%)",
        }}
      >
        {/* ---------- Menu ---------- */}
        <nav className="mx-auto mb-8 flex max-w-7xl justify-center gap-3">
          <span className="rounded-full px-7 py-3 text-lg font-bold text-[#0C1B18]" style={{ background: `linear-gradient(135deg, #FFD97A, ${GOLD})` }}>
            Find a Book
          </span>
          <Link
            href="/borrow"
            className="rounded-full px-7 py-3 text-lg font-bold ring-1 ring-white/20 transition hover:bg-white/10"
          >
            Borrow
          </Link>
        </nav>

        {/* ---------- Title ---------- */}
        <header className="text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-sm font-semibold uppercase tracking-[0.5em]"
            style={{ color: GOLD }}
          >
            VIT Library Kiosk
          </motion.p>
          <div className="mt-2 flex justify-center gap-1 font-serif text-7xl font-black md:text-9xl">
            {LETTERS.map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 90, scale: 0.3, rotate: -12 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                transition={{ delay: 0.15 + 0.12 * i, type: "spring", stiffness: 240, damping: 13 }}
                className="bg-gradient-to-b from-[#FFF1C7] via-[#F2C45A] to-[#B8791A] bg-clip-text text-transparent"
              >
                {ch}
              </motion.span>
            ))}
          </div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mt-3 font-serif text-2xl italic md:text-3xl"
          >
            Every reader&apos;s next chapter.
          </motion.p>
        </header>

        {/* ---------- AI Librarian ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.6 }}
          className="mx-auto mt-10 max-w-4xl rounded-3xl p-6 shadow-2xl ring-1 ring-white/15 backdrop-blur md:p-8"
          style={{ background: "rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">✨</span>
            <h2 className="font-serif text-3xl font-bold md:text-4xl" style={{ color: GOLD }}>
              Ask the AI Librarian
            </h2>
          </div>
          <p className="mt-2 text-lg opacity-80">
            Tell me what the visitor wants, even half a title: &ldquo;a Tamil historical novel by Kalki&rdquo; or
            &ldquo;an adventure story for a 10 year old&rdquo;.
          </p>
          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <input
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askLibrarian()}
              placeholder="What is the visitor looking for?"
              aria-label="Describe the book the visitor wants"
              className="flex-1 rounded-2xl bg-[#FBF6EA] px-6 py-5 text-xl text-[#0C1B18] outline-none ring-2 ring-transparent placeholder:text-[#0C1B18]/50 focus:ring-[#E8B04B]"
            />
            <button
              onClick={askLibrarian}
              disabled={aiLoading}
              className="rounded-2xl px-9 py-5 text-xl font-extrabold text-[#0C1B18] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-60"
              style={{ background: `linear-gradient(135deg, #FFD97A, ${GOLD})` }}
            >
              {aiLoading ? "Searching the shelves..." : "Find the book"}
            </button>
          </div>

          {aiError && <p className="mt-4 text-lg" style={{ color: GOLD }}>{aiError}</p>}

          {aiPicks && aiPicks.length === 0 && (
            <p className="mt-5 text-lg opacity-80">
              No matching book found in the catalogue. Try describing it differently.
            </p>
          )}

          {aiPicks && aiPicks.length > 0 && (
            <div className="mt-6 space-y-4">
              {aiPicks.map((p, i) => (
                <motion.button
                  key={p.book.book_id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 * i }}
                  onClick={() => setSelected(p.book)}
                  className="flex w-full items-center gap-5 rounded-2xl bg-black/25 p-4 text-left ring-1 ring-white/10 transition hover:bg-black/35"
                >
                  <div className="w-24 shrink-0 md:w-28">
                    <BookCover book={p.book} />
                  </div>
                  <div>
                    <LangBadge language={p.book.language} />
                    <div className="mt-2 font-serif text-2xl font-bold md:text-3xl">{p.book.title}</div>
                    <div className="text-lg opacity-80">{p.book.author}</div>
                    <div className="mt-2 text-lg italic" style={{ color: GOLD }}>
                      &ldquo;{p.reason}&rdquo;
                    </div>
                  </div>
                </motion.button>
              ))}
              <p className="text-sm opacity-60">
                {aiMode === "ai"
                  ? "Picked by AI from the Bookora catalogue only."
                  : "AI is unavailable right now, so simple keyword matching was used."}
              </p>
            </div>
          )}
        </motion.section>

        {/* ---------- Browse ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.6 }}
          className="mx-auto mt-12 max-w-7xl"
        >
          <h2 className="text-center font-serif text-3xl font-bold md:text-4xl">Browse the shelves</h2>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author or genre..."
            aria-label="Search books"
            className="mx-auto mt-5 block w-full max-w-3xl rounded-2xl bg-[#FBF6EA] px-6 py-4 text-xl text-[#0C1B18] outline-none ring-2 ring-transparent placeholder:text-[#0C1B18]/50 focus:ring-[#E8B04B]"
          />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {["All", "Tamil", "Hindi", "English"].map((l) => {
              const active = lang === l;
              return (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className="rounded-full px-6 py-3 text-lg font-bold ring-1 ring-white/20 transition active:scale-95"
                  style={{
                    background: active ? LANG_STYLE[l]?.badge ?? GOLD : "rgba(255,255,255,0.06)",
                    color: active ? "#0C1B18" : IVORY,
                  }}
                >
                  {l}
                </button>
              );
            })}
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              aria-label="Filter by genre"
              className="rounded-full bg-[#FBF6EA] px-5 py-3 text-lg font-semibold text-[#0C1B18] outline-none"
            >
              {genres.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
          <p className="mt-4 text-center text-lg opacity-70">
            Showing {results.length} of {books.length} books
          </p>

          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {results.map((b) => (
              <motion.button
                key={b.book_id}
                onClick={() => setSelected(b)}
                whileHover={{ y: -10, scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="text-left"
              >
                <BookCover book={b} />
                <div className="mt-3 line-clamp-2 font-serif text-lg font-bold leading-snug">{b.title}</div>
                <div className="line-clamp-1 text-sm opacity-70">{b.author}</div>
                <div className="mt-1.5">
                  <LangBadge language={b.language} />
                </div>
              </motion.button>
            ))}
          </div>
        </motion.section>

        <footer className="mx-auto mt-16 max-w-3xl text-center text-sm opacity-50">
          Catalogue: The Fable Club (CC BY 4.0). Borrowing reference data: Seattle Public Library open data.
          Covers: Open Library and Google Books where available.
        </footer>

        {/* ---------- Book detail ---------- */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[92vh] w-full max-w-4xl overflow-auto rounded-3xl p-6 shadow-2xl ring-1 ring-white/20 md:p-10"
                style={{ background: "linear-gradient(160deg,#16403A,#0B1D19)" }}
              >
                <div className="flex flex-col gap-8 md:flex-row">
                  <div className="mx-auto w-56 shrink-0 md:w-72">
                    <BookCover book={selected} big />
                  </div>
                  <div className="flex-1">
                    <LangBadge language={selected.language} />
                    <h2 className="mt-3 font-serif text-4xl font-black leading-tight md:text-5xl">
                      {selected.title}
                    </h2>
                    <p className="mt-2 text-2xl opacity-90">by {selected.author}</p>
                    <dl className="mt-6 grid grid-cols-2 gap-4 text-lg">
                      {[
                        ["Genre", selected.genre],
                        ["Audience", selected.audience],
                        ["Reading level (age)", selected.reading_level],
                        ["Original language", selected.original_language],
                        [
                          "First published",
                          `${selected.first_published || "Unknown"}${
                            selected.year_is_approximate === "True" ? " (approx.)" : ""
                          }`,
                        ],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                          <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>
                            {k}
                          </dt>
                          <dd className="mt-1 font-semibold">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      onClick={() => setSelected(null)}
                      className="mt-8 rounded-full px-10 py-4 text-xl font-extrabold text-[#0C1B18] transition hover:brightness-110 active:scale-95"
                      style={{ background: `linear-gradient(135deg, #FFD97A, ${GOLD})` }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
