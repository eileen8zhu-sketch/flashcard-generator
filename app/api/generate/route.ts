import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Strips markdown code fences if the model wraps its JSON in them.
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return fenced ? fenced[1].trim() : text.trim();
}

export async function POST(req: NextRequest) {
  try {
    const { text, count } = await req.json();

    if (!text || typeof text !== "string" || text.trim().length < 20) {
      return NextResponse.json(
        { error: "Please provide at least a few sentences of source text." },
        { status: 400 }
      );
    }

    const numCards = Math.min(Math.max(Number(count) || 10, 1), 30);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: `You are generating study flashcards from source material.

Read the text below and produce exactly ${numCards} flashcards that test understanding of the most important concepts. Each flashcard needs a clear, specific question and a concise, accurate answer.

Respond with ONLY a JSON array, no other text, in this exact format:
[{"question": "...", "answer": "..."}]

Source text:
"""
${text.slice(0, 12000)}
"""`,
        },
      ],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from model");
    }

    const jsonStr = extractJson(textBlock.text);
    const cards = JSON.parse(jsonStr);

    if (!Array.isArray(cards)) {
      throw new Error("Model did not return an array");
    }

    return NextResponse.json({ cards });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate flashcards. Check your API key and try again." },
      { status: 500 }
    );
  }
}
