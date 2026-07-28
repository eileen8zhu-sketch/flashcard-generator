"use client";

import { useState } from "react";

type Card = { question: string; answer: string };

export default function Home() {
  const [sourceText, setSourceText] = useState("");
  const [cardCount, setCardCount] = useState(10);
  const [cards, setCards] = useState<Card[]>([]);
  const [deckTitle, setDeckTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleGenerate() {
    setError("");
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sourceText, count: cardCount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setCards(data.cards);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function updateCard(index: number, field: "question" | "answer", value: string) {
    setCards((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
  }

  function removeCard(index: number) {
    setCards((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setError("");
    if (!deckTitle.trim()) {
      setError("Give this deck a title before saving.");
      return;
    }
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: deckTitle, cards }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setSaved(true);
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          (01)
        </span>
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          Flashcard Studio
        </span>
      </div>
      <h1 className="text-4xl font-display italic font-medium mb-2 text-primary">
        Notes into flashcards
      </h1>
      <p className="text-muted font-body font-light mb-10">
        Paste in your notes and turn them into flashcards in seconds.
      </p>

      <section className="mb-10">
        <label className="block text-xs font-body font-light tracking-[0.2em] text-muted uppercase mb-3">
          Source text
        </label>
        <textarea
          className="w-full h-48 p-4 rounded-md border border-white/10 bg-surface text-ink placeholder:text-muted/60 focus:outline-none focus:border-primary/60 transition"
          placeholder="Paste your notes, an article, or a chapter here..."
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
        />

        <div className="flex items-center gap-6 mt-4">
          <label className="text-xs font-body font-light tracking-[0.15em] text-muted uppercase">
            Cards{" "}
            <input
              type="number"
              min={1}
              max={30}
              value={cardCount}
              onChange={(e) => setCardCount(Number(e.target.value))}
              className="w-14 ml-2 px-2 py-1 rounded bg-surface border border-white/10 text-ink normal-case tracking-normal"
            />
          </label>
          <button
            onClick={handleGenerate}
            disabled={loading || sourceText.trim().length < 20}
            className="px-6 py-2.5 rounded-full border border-primary text-primary font-body text-xs tracking-[0.15em] uppercase disabled:opacity-30 hover:bg-primary hover:text-bg transition-all"
          >
            {loading ? "Generating..." : "Generate flashcards"}
          </button>
        </div>
      </section>

      {error && (
        <div className="mb-8 px-4 py-3 rounded-md border border-tertiary bg-tertiary/20 text-primary text-sm font-body font-light">
          {error}
        </div>
      )}

      {cards.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-3">
            <h2 className="text-2xl font-display italic text-primary">
              Review your cards
            </h2>
            <span className="text-xs font-body font-light tracking-[0.15em] text-muted uppercase">
              {cards.length} cards
            </span>
          </div>

          <div className="space-y-4 mb-8">
            {cards.map((card, i) => (
              <div
                key={i}
                className="p-4 rounded-md border border-white/10 bg-surface"
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="text-xs font-body font-light tracking-[0.15em] uppercase text-primary">
                    ({String(i + 1).padStart(2, "0")}) Question
                  </span>
                  <button
                    onClick={() => removeCard(i)}
                    className="text-xs font-body font-light tracking-[0.1em] uppercase text-muted hover:text-tertiary transition"
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  className="w-full mb-3 p-2 rounded bg-surfaceLight border border-white/5 text-sm font-body font-light text-ink"
                  value={card.question}
                  onChange={(e) => updateCard(i, "question", e.target.value)}
                />
                <span className="text-xs font-body font-light tracking-[0.15em] uppercase text-secondary">
                  Answer
                </span>
                <textarea
                  className="w-full mt-1 p-2 rounded bg-surfaceLight border border-white/5 text-sm font-body font-light text-ink"
                  value={card.answer}
                  onChange={(e) => updateCard(i, "answer", e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Deck title (e.g. Biology Ch. 4)"
              value={deckTitle}
              onChange={(e) => setDeckTitle(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-full bg-surface border border-white/10 text-ink font-body font-light placeholder:text-muted/60"
            />
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-full border border-secondary text-secondary font-body text-xs tracking-[0.15em] uppercase hover:bg-secondary hover:text-ink transition-all"
            >
              Save deck
            </button>
          </div>

          {saved && (
            <p className="mt-4 text-xs font-body font-light tracking-[0.15em] uppercase text-secondary">
              Deck saved
            </p>
          )}
        </section>
      )}
    </main>
  );
}

