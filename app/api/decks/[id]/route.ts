import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const deckId = Number(params.id);

  if (!Number.isInteger(deckId)) {
    return NextResponse.json({ error: "Invalid deck id" }, { status: 400 });
  }

  const deck = db
    .prepare("SELECT id, title, created_at FROM decks WHERE id = ?")
    .get(deckId);

  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  const cards = db
    .prepare(
      `SELECT id, question, answer, correct_count, incorrect_count
       FROM cards WHERE deck_id = ? ORDER BY id ASC`
    )
    .all(deckId);

  return NextResponse.json({ deck, cards });
}