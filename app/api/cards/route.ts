import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { title, cards } = await req.json();

    if (!title || !Array.isArray(cards) || cards.length === 0) {
      return NextResponse.json(
        { error: "A deck title and at least one card are required." },
        { status: 400 }
      );
    }

    const insertDeck = db.prepare("INSERT INTO decks (title) VALUES (?)");
    const deckResult = insertDeck.run(title);
    const deckId = deckResult.lastInsertRowid;

    const insertCard = db.prepare(
      "INSERT INTO cards (deck_id, question, answer) VALUES (?, ?, ?)"
    );
    const insertMany = db.transaction((rows: { question: string; answer: string }[]) => {
      for (const row of rows) {
        insertCard.run(deckId, row.question, row.answer);
      }
    });
    insertMany(cards);

    return NextResponse.json({ deckId });
  } catch (err) {
    console.error("Save error:", err);
    return NextResponse.json({ error: "Failed to save deck." }, { status: 500 });
  }
}

export async function GET() {
  const decks = db
    .prepare(
      `SELECT decks.id, decks.title, decks.created_at, COUNT(cards.id) as card_count
       FROM decks LEFT JOIN cards ON cards.deck_id = decks.id
       GROUP BY decks.id ORDER BY decks.created_at DESC`
    )
    .all();

  return NextResponse.json({ decks });
}
