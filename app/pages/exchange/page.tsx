"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Header from "../../components/header/header";
import Footer from "../../components/footer/footer";
import ExchangeMatchCard from "../../components/ExchangeMatchCard/ExchangeMatchCard";

interface MatchBook {
  _id: string;
  book: string;
  author: string;
  uploadedImages?: string[];
  category: string;
  userId: { username: string; profilepicture?: string; fname: string; lname: string };
}

interface Match {
  book: MatchBook;
  score: number;
  reason: string;
  reasonTags?: string[];
  breakdown?: {
    wantFit: number;
    reciprocalFit: number;
    qualitySignal: number;
    freshnessDiversity: number;
  };
}

const ExchangePage: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [wantedBooks, setWantedBooks] = useState<string[]>([]);
  const [wantedInput, setWantedInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [matchMode, setMatchMode] = useState<"hybrid" | "deterministic" | null>(null);

  const sendFeedback = async (payload: { bookId: string; event: string; score?: number }) => {
    try {
      await fetch("/api/ai/match/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Keep feedback fire-and-forget so it never interrupts user flow.
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/pages/LoginPages/userlogin");
  }, [status, router]);

  const userId = (session?.user as { id?: string })?.id ?? "";

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/users/${userId}/wanted`)
      .then((r) => r.json())
      .then((d) => setWantedBooks(d.wantedBooks ?? []));
  }, [userId]);

  const handleFindMatches = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/match");
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed to find matches"); return; }
      setMatches(data.matches ?? []);
      setMatchMode(data.aiReranked ? "hybrid" : "deterministic");
      if ((data.matches ?? []).length === 0) setError("No matches found. Try adding more books to your wanted list.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (matches.length === 0) return;
    matches.slice(0, 6).forEach((match) => {
      void sendFeedback({
        bookId: match.book._id,
        event: "match_view",
        score: match.score,
      });
    });
  }, [matches]);

  const handleAddWanted = async () => {
    if (!wantedInput.trim() || !userId) return;
    const res = await fetch(`/api/users/${userId}/wanted`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book: wantedInput.trim() }),
    });
    const data = await res.json();
    setWantedBooks(data.wantedBooks ?? []);
    setWantedInput("");
  };

  const handleRemoveWanted = async (book: string) => {
    if (!userId) return;
    const res = await fetch(`/api/users/${userId}/wanted`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book }),
    });
    const data = await res.json();
    setWantedBooks(data.wantedBooks ?? []);
  };

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10 flex flex-col gap-8">
        <div>
          <h1 className="font-monument-ultra text-3xl text-purple mb-2">Book Exchange</h1>
          <p className="font-monument text-text-secondary">Find AI-powered exchange matches based on books you want.</p>
        </div>

        {/* Wanted Books */}
        <div className="bg-bg-white rounded-card p-6 shadow-sm">
          <h2 className="font-monument-black text-purple text-lg mb-4">My Wanted Books</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {wantedBooks.length === 0 && (
              <p className="font-monument text-text-secondary text-sm">No books added yet.</p>
            )}
            {wantedBooks.map((book) => (
              <span key={book} className="flex items-center gap-1 bg-purple/10 text-purple rounded-pill px-3 py-1 font-monument text-sm">
                {book}
                <button onClick={() => handleRemoveWanted(book)} className="ml-1 hover:text-red-500 transition-colors text-xs">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add a book title or category..."
              value={wantedInput}
              onChange={(e) => setWantedInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddWanted()}
              className="flex-1 border border-gray-200 rounded-card px-4 py-2.5 font-monument-regular focus:ring-2 focus:ring-purple focus:outline-none"
            />
            <button
              onClick={handleAddWanted}
              className="bg-purple text-white rounded-button px-5 py-2.5 font-monument-black text-sm hover:bg-purple-dark transition-all"
            >
              Add
            </button>
          </div>
        </div>

        {/* Find Matches Button */}
        <button
          onClick={handleFindMatches}
          disabled={loading || wantedBooks.length === 0}
          className="bg-purple text-white rounded-button px-8 py-4 font-monument-ultra text-base hover:bg-purple-dark transition-all disabled:opacity-50 self-start"
        >
          {loading ? "🔍 Finding Matches..." : "✨ Find AI Matches"}
        </button>

        {error && <p className="text-red-500 font-monument text-sm">{error}</p>}

        {matchMode && (
          <p className="font-monument text-xs text-text-secondary">
            {matchMode === "hybrid"
              ? "AI reranked mode: deterministic matching plus AI refinement."
              : "Deterministic mode: stable fallback scoring (AI unavailable or skipped)."}
          </p>
        )}

        {/* Matches */}
        {matches.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="font-monument-black text-purple text-lg">Your Matches</h2>
            {matches.map((m, i) => (
              <ExchangeMatchCard
                key={i}
                book={m.book}
                score={m.score}
                reason={m.reason}
                reasonTags={m.reasonTags}
                breakdown={m.breakdown}
                onViewBook={(bookId, score) => {
                  void sendFeedback({ bookId, event: "match_click", score });
                }}
              />
            ))}
          </div>
        )}

        {!loading && matches.length === 0 && wantedBooks.length > 0 && !error && (
          <div className="bg-bg-white rounded-card p-10 text-center">
            <p className="font-monument text-text-secondary">Click &quot;Find AI Matches&quot; to discover exchange opportunities.</p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default ExchangePage;