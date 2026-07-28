"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Card = {
  id: number;
  question: string;
  answer: string;
  correct_count: number;
  incorrect_count: number;
};
type Deck = { id: number; title: string };

export default function StudyPage() {
  const { id } = useParams();
  const router = useRouter();

  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionResults, setSessionResults] = useState({ correct: 0, incorrect: 0 });

  useEffect(() => {
    async function loadDeck() {
      const res = await fetch(`/api/decks/${id}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = await res.json();
      setDeck(data.deck);
      setCards(data.cards);
      setLoading(false);
    }
    loadDeck();
  }, [id]);

  async function recordResult(correct: boolean) {
    const card = cards[index];

    // Update the count locally right away so the UI feels instant,
    // rather than waiting on the network request to finish.
    setSessionResults((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      incorrect: prev.incorrect + (correct ? 0 : 1),
    }));

    await fetch(`/api/cards/${card.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correct }),
    });

    goToNext();
  }

  function goToNext() {
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  if (loading) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16 font-body font-light text-muted">
        Loading...
      </main>
    );
  }

  if (!deck) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="font-body font-light text-muted mb-2">Deck not found.</p>
        <Link href="/decks" className="text-primary font-body text-xs tracking-[0.15em] uppercase underline">
          Back to my decks
        </Link>
      </main>
    );
  }

  // Reached the end of the deck
  if (index >= cards.length) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-20 text-center">
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          Session complete
        </span>
        <h1 className="text-3xl font-display italic font-medium mb-4 mt-2 text-primary">
          {sessionResults.correct} of {cards.length} correct
        </h1>
        <p className="text-muted font-body font-light mb-8">
          {sessionResults.incorrect} missed this round
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              setIndex(0);
              setSessionResults({ correct: 0, incorrect: 0 });
            }}
            className="px-6 py-2.5 rounded-full border border-primary text-primary font-body text-xs tracking-[0.15em] uppercase hover:bg-primary hover:text-bg transition-all"
          >
            Study again
          </button>
          <Link
            href="/decks"
            className="px-6 py-2.5 rounded-full border border-white/20 text-muted font-body text-xs tracking-[0.15em] uppercase hover:border-white/40 transition"
          >
            Back to my decks
          </Link>
        </div>
      </main>
    );
  }

  const card = cards[index];

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="text-2xl font-display italic text-primary">{deck.title}</h1>
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          ({String(index + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")})
        </span>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="w-full min-h-64 p-8 rounded-md border border-white/10 bg-surface flex items-center justify-center text-center text-lg font-body font-light text-ink cursor-pointer hover:border-primary/40 transition-all"
      >
        {flipped ? card.answer : card.question}
      </button>

      <p className="text-center text-xs font-body font-light tracking-[0.15em] uppercase text-muted mt-4">
        Click the card to {flipped ? "see the question" : "reveal the answer"}
      </p>

      {flipped && (
        <div className="flex justify-center gap-3 mt-8">
          <button
            onClick={() => recordResult(false)}
            className="px-6 py-2.5 rounded-full border border-tertiary text-primary font-body text-xs tracking-[0.15em] uppercase hover:bg-tertiary/20 transition-all"
          >
            Missed it
          </button>
          <button
            onClick={() => recordResult(true)}
            className="px-6 py-2.5 rounded-full border border-secondary text-secondary font-body text-xs tracking-[0.15em] uppercase hover:bg-secondary hover:text-ink transition-all"
          >
            Got it
          </button>
        </div>
      )}
    </main>
  );
}
