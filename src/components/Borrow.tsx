"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import confetti from "canvas-confetti";
import type { Book } from "@/lib/catalogue";
import { BookCover, LangBadge } from "@/components/Home";
import { STUDENTS, type Student, type PastLoan, type CurrentLoan } from "@/lib/students";

const GOLD = "#E8B04B";
const IVORY = "#F6EFE0";
const goldBtn = { background: `linear-gradient(135deg, #FFD97A, ${GOLD})` };
const glass = { background: "rgba(255,255,255,0.07)" };

type Receipt = { no: string; student: Student; book: Book; issued: string; due: string };

const fmt = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Borrow({ books }: { books: Book[] }) {
  const byId = useMemo(() => new Map(books.map((b) => [b.book_id, b])), [books]);

  const [student, setStudent] = useState<Student | null>(null);
  const [reg, setReg] = useState("");
  const [pass, setPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [loans, setLoans] = useState<CurrentLoan[]>([]);
  const [past, setPast] = useState<PastLoan[]>([]);

  const [search, setSearch] = useState("");
  const [pick, setPick] = useState<Book | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [notice, setNotice] = useState("");

  function login() {
    const s = STUDENTS.find(
      (x) => x.reg.toLowerCase() === reg.trim().toLowerCase() && x.password === pass
    );
    if (!s) {
      setLoginError("Registration number or password is incorrect.");
      return;
    }
    setLoginError("");
    setStudent(s);
    setLoans(s.current);
    setPast(s.history);
    setSearch("");
    setPick(null);
    setNotice("");
  }

  function logout() {
    setStudent(null);
    setReg("");
    setPass("");
    setPick(null);
    setReceipt(null);
  }

  const recommended = useMemo(() => {
    if (!student) return [];
    const seen = new Set([...loans.map((l) => l.book_id), ...past.map((p) => p.book_id)]);
    return books
      .filter((b) => !seen.has(b.book_id))
      .map((b) => ({
        b,
        score: (student.interests.includes(b.genre) ? 2 : 0) + (b.language === student.favLanguage ? 1 : 0),
      }))
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score || a.b.book_id.localeCompare(b.b.book_id))
      .slice(0, 4)
      .map((x) => x.b);
  }, [student, books, loans, past]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return books
      .filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
      .slice(0, 6);
  }, [search, books]);

  function confirmBorrow() {
    if (!student || !pick) return;
    if (loans.some((l) => l.book_id === pick.book_id)) {
      setNotice(`${student.name} already has "${pick.title}" on loan.`);
      setPick(null);
      return;
    }
    const today = new Date();
    const due = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
    const issued = fmt(today);
    const dueText = fmt(due);
    setLoans((l) => [{ book_id: pick.book_id, issued, due: dueText }, ...l]);
    setReceipt({
      no: `BKR-${Math.floor(100000 + Math.random() * 900000)}`,
      student,
      book: pick,
      issued,
      due: dueText,
    });
    setPick(null);
    setSearch("");
    setNotice("");
    confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } });
  }

  function returnBook(loan: CurrentLoan) {
    setLoans((l) => l.filter((x) => x.book_id !== loan.book_id));
    setPast((p) => [{ book_id: loan.book_id, issued: loan.issued, returned: fmt(new Date()) }, ...p]);
    setNotice("Book returned. Thank you!");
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
        {/* Navigation */}
        <nav className="mx-auto mb-8 flex max-w-7xl justify-center gap-3">
          <Link
            href="/"
            className="rounded-full px-7 py-3 text-lg font-bold ring-1 ring-white/20 transition hover:bg-white/10"
          >
            Find a Book
          </Link>
          <span className="rounded-full px-7 py-3 text-lg font-bold text-[#0C1B18]" style={goldBtn}>
            Borrow
          </span>
        </nav>

        <header className="text-center">
          <h1 className="font-serif text-5xl font-black md:text-7xl" style={{ color: GOLD }}>
            Borrow a Book
          </h1>
          <p className="mt-2 font-serif text-xl italic opacity-80">Volunteer desk</p>
        </header>

        {/* ---------------- LOGIN ---------------- */}
        {!student && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-10 max-w-xl rounded-3xl p-8 shadow-2xl ring-1 ring-white/15"
            style={glass}
          >
            <h2 className="font-serif text-3xl font-bold">Student sign in</h2>
            <div className="mt-5 space-y-4">
              <input
                value={reg}
                onChange={(e) => setReg(e.target.value)}
                placeholder="Registration number"
                aria-label="Registration number"
                className="w-full rounded-2xl bg-[#FBF6EA] px-5 py-4 text-xl text-[#0C1B18] outline-none ring-2 ring-transparent placeholder:text-[#0C1B18]/50 focus:ring-[#E8B04B]"
              />
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login()}
                placeholder="Password"
                aria-label="Password"
                className="w-full rounded-2xl bg-[#FBF6EA] px-5 py-4 text-xl text-[#0C1B18] outline-none ring-2 ring-transparent placeholder:text-[#0C1B18]/50 focus:ring-[#E8B04B]"
              />
              {loginError && <p className="text-lg" style={{ color: "#FB7185" }}>{loginError}</p>}
              <button
                onClick={login}
                className="w-full rounded-2xl py-4 text-xl font-extrabold text-[#0C1B18] transition hover:brightness-110 active:scale-95"
                style={goldBtn}
              >
                Sign in
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-black/25 p-4 ring-1 ring-white/10">
              <p className="text-sm font-bold uppercase tracking-wider" style={{ color: GOLD }}>
                Demo accounts (fictional students)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {STUDENTS.map((s) => (
                  <button
                    key={s.reg}
                    onClick={() => {
                      setReg(s.reg);
                      setPass(s.password);
                      setLoginError("");
                    }}
                    className="rounded-full bg-white/10 px-4 py-2 text-base font-semibold ring-1 ring-white/20 transition hover:bg-white/20"
                  >
                    {s.reg} · {s.name}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm opacity-70">
                Tap a demo account to fill it in. The password for all demo accounts is demo123. This is
                demo data only: no real student records or passwords are used.
              </p>
            </div>
          </motion.section>
        )}

        {/* ---------------- STUDENT DASHBOARD ---------------- */}
        {student && (
          <div className="mx-auto mt-10 max-w-6xl space-y-8">
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 rounded-3xl p-6 shadow-2xl ring-1 ring-white/15 md:flex-row md:items-center md:justify-between"
              style={glass}
            >
              <div>
                <p className="text-sm font-bold uppercase tracking-wider" style={{ color: GOLD }}>
                  {student.reg}
                </p>
                <h2 className="font-serif text-4xl font-black">Welcome, {student.name}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {student.interests.map((i) => (
                    <span
                      key={i}
                      className="rounded-full bg-white/10 px-4 py-1.5 text-base font-semibold ring-1 ring-white/20"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={logout}
                className="rounded-full px-8 py-3 text-lg font-bold ring-1 ring-white/30 transition hover:bg-white/10"
              >
                Sign out
              </button>
            </motion.section>

            {notice && (
              <p className="rounded-2xl bg-black/30 px-5 py-3 text-lg ring-1 ring-white/10" style={{ color: GOLD }}>
                {notice}
              </p>
            )}

            {/* Issue a new book */}
            <section className="rounded-3xl p-6 shadow-2xl ring-1 ring-white/15 md:p-8" style={glass}>
              <h3 className="font-serif text-3xl font-bold" style={{ color: GOLD }}>
                Issue a book
              </h3>
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPick(null);
                }}
                placeholder="Search the catalogue by title or author..."
                aria-label="Search for a book to issue"
                className="mt-4 w-full rounded-2xl bg-[#FBF6EA] px-5 py-4 text-xl text-[#0C1B18] outline-none ring-2 ring-transparent placeholder:text-[#0C1B18]/50 focus:ring-[#E8B04B]"
              />

              {searchResults.length > 0 && !pick && (
                <div className="mt-4 space-y-3">
                  {searchResults.map((b) => (
                    <button
                      key={b.book_id}
                      onClick={() => setPick(b)}
                      className="flex w-full items-center gap-4 rounded-2xl bg-black/25 p-3 text-left ring-1 ring-white/10 transition hover:bg-black/40"
                    >
                      <div className="w-14 shrink-0">
                        <BookCover book={b} />
                      </div>
                      <div className="flex-1">
                        <div className="font-serif text-xl font-bold">{b.title}</div>
                        <div className="opacity-75">{b.author}</div>
                      </div>
                      <LangBadge language={b.language} />
                    </button>
                  ))}
                </div>
              )}
              {search.trim() && searchResults.length === 0 && (
                <p className="mt-4 text-lg opacity-70">No book found. Try another word.</p>
              )}

              {pick && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 flex flex-col items-center gap-6 rounded-2xl bg-black/30 p-6 ring-1 ring-white/10 md:flex-row"
                >
                  <div className="w-40 shrink-0">
                    <BookCover book={pick} />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <LangBadge language={pick.language} />
                    <h4 className="mt-2 font-serif text-3xl font-black">{pick.title}</h4>
                    <p className="text-xl opacity-80">{pick.author}</p>
                    <p className="mt-3 text-lg opacity-80">
                      Issue to <b>{student.name}</b> for 14 days?
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
                      <button
                        onClick={confirmBorrow}
                        className="rounded-full px-10 py-4 text-xl font-extrabold text-[#0C1B18] transition hover:brightness-110 active:scale-95"
                        style={goldBtn}
                      >
                        Confirm borrow
                      </button>
                      <button
                        onClick={() => setPick(null)}
                        className="rounded-full px-8 py-4 text-xl font-bold ring-1 ring-white/30 transition hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
              <p className="mt-4 text-sm opacity-60">
                Demo only: the dataset has no real stock or availability, so availability is not checked.
              </p>
            </section>

            {/* Currently borrowed */}
            <section>
              <h3 className="font-serif text-3xl font-bold">Currently borrowed</h3>
              {loans.length === 0 ? (
                <p className="mt-3 text-lg opacity-70">No books on loan right now.</p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {loans.map((l) => {
                    const b = byId.get(l.book_id);
                    if (!b) return null;
                    return (
                      <div
                        key={l.book_id}
                        className="flex items-center gap-4 rounded-2xl p-4 ring-1 ring-white/15"
                        style={glass}
                      >
                        <div className="w-20 shrink-0">
                          <BookCover book={b} />
                        </div>
                        <div className="flex-1">
                          <div className="font-serif text-xl font-bold">{b.title}</div>
                          <div className="text-sm opacity-75">{b.author}</div>
                          <div className="mt-1 text-sm" style={{ color: GOLD }}>
                            Issued {l.issued} · Due {l.due}
                          </div>
                          <button
                            onClick={() => returnBook(l)}
                            className="mt-2 rounded-full px-5 py-2 text-base font-bold text-[#0C1B18] transition hover:brightness-110 active:scale-95"
                            style={goldBtn}
                          >
                            Return book
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Previous records */}
            <section>
              <h3 className="font-serif text-3xl font-bold">Previous borrowing record</h3>
              <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-5">
                {past.map((p, i) => {
                  const b = byId.get(p.book_id);
                  if (!b) return null;
                  return (
                    <div key={`${p.book_id}-${i}`}>
                      <BookCover book={b} />
                      <div className="mt-2 line-clamp-2 font-serif text-base font-bold leading-snug">{b.title}</div>
                      <div className="text-xs opacity-70">
                        {p.issued} to {p.returned}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recommended */}
            <section>
              <h3 className="font-serif text-3xl font-bold">Picked for {student.name}</h3>
              <p className="opacity-70">Based on their interests and what they have already read.</p>
              <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
                {recommended.map((b) => (
                  <motion.button
                    key={b.book_id}
                    whileHover={{ y: -8 }}
                    onClick={() => {
                      setSearch(b.title);
                      setPick(b);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-left"
                  >
                    <BookCover book={b} />
                    <div className="mt-2 line-clamp-2 font-serif text-lg font-bold leading-snug">{b.title}</div>
                    <div className="text-sm opacity-70">{b.author}</div>
                    <div className="mt-1 text-sm font-bold" style={{ color: GOLD }}>
                      Tap to issue
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ---------------- RECEIPT ---------------- */}
        <AnimatePresence>
          {receipt && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReceipt(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ y: -300, rotate: -4, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                exit={{ y: 200, opacity: 0 }}
                transition={{ type: "spring", stiffness: 160, damping: 16 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-xl bg-[#FBF6EA] p-8 font-mono text-[#0C1B18] shadow-2xl"
              >
                <div className="text-center">
                  <div className="font-serif text-3xl font-black">BOOKORA</div>
                  <div className="text-xs uppercase tracking-[0.3em]">Library receipt</div>
                </div>
                <hr className="my-4 border-dashed border-[#0C1B18]/40" />
                <div className="space-y-1 text-base">
                  <div>Receipt no: {receipt.no}</div>
                  <div>Student: {receipt.student.name} ({receipt.student.reg})</div>
                  <div className="pt-2 font-bold">{receipt.book.title}</div>
                  <div>{receipt.book.author} · {receipt.book.language}</div>
                  <div className="pt-2">Issued: {receipt.issued}</div>
                  <div>Due back: {receipt.due}</div>
                </div>
                <hr className="my-4 border-dashed border-[#0C1B18]/40" />
                <p className="text-center text-xs">
                  DEMO RECEIPT. Fictional student, no real stock is tracked.
                </p>
                <button
                  onClick={() => setReceipt(null)}
                  className="mt-5 w-full rounded-full py-3 text-lg font-extrabold transition hover:brightness-110 active:scale-95"
                  style={goldBtn}
                >
                  Done
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
