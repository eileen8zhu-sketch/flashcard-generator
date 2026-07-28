"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Deck = { id: number; title: string; created_at: string; card_count: number };

export default function DecksPage() {
  const [decks, setDecks] = useState<Deck[]>([]);

  useEffect(() => {
    async function loadDecks() {
      const res = await fetch("/api/cards");
      const data = await res.json();
      setDecks(data.decks);
    }
    loadDecks();
  }, []);

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          (02)
        </span>
        <span className="text-xs font-body font-light tracking-[0.2em] text-muted uppercase">
          Saved decks
        </span>
      </div>
      <h1 className="text-4xl font-display italic font-medium mb-10 text-primary">
        My decks
      </h1>

      {decks.length === 0 && (
        <p className="text-muted font-body font-light">
          No decks yet. Generate and save one from the home page.
        </p>
      )}

      <div className="space-y-3">
        {decks.map((deck) => (
          <Link
            key={deck.id}
            href={`/decks/${deck.id}/study`}
            className="flex items-center justify-between p-4 rounded-md border border-white/10 bg-surface hover:border-primary/50 transition"
          >
            <h2 className="font-display italic text-lg text-ink">{deck.title}</h2>
            <p className="text-xs font-body font-light tracking-[0.15em] uppercase text-secondary">
              {deck.card_count} cards
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
