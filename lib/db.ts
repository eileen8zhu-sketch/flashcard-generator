import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "flashcards.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS decks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deck_id INTEGER NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (deck_id) REFERENCES decks(id)
  );
`);

// Migration: add study-tracking columns if this database was created before
// study mode existed. ALTER TABLE throws if the column is already there,
// so we just ignore that specific error.
function addColumnIfMissing(column: string, definition: string) {
  try {
    db.exec(`ALTER TABLE cards ADD COLUMN ${column} ${definition}`);
  } catch (err: any) {
    if (!err.message.includes("duplicate column name")) throw err;
  }
}
addColumnIfMissing("correct_count", "INTEGER NOT NULL DEFAULT 0");
addColumnIfMissing("incorrect_count", "INTEGER NOT NULL DEFAULT 0");

export default db;