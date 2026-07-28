import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const cardId = Number(params.id);
  const { correct } = await req.json();

  if (!Number.isInteger(cardId) || typeof correct !== "boolean") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const column = correct ? "correct_count" : "incorrect_count";

  db.prepare(`UPDATE cards SET ${column} = ${column} + 1 WHERE id = ?`).run(
    cardId
  );

  return NextResponse.json({ success: true });
}