import Database, { Database as DatabaseType } from "better-sqlite3";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const dbPath = process.env.SQLITE_PATH || "./data/app.db";
const db: DatabaseType = new Database(dbPath);


// Enforce foreign keys
db.pragma("foreign_keys = ON");

// Simple migration runner
function runMigrations() {
  const dir = path.join(__dirname, "..", "db", "migrations");
  if (!fs.existsSync(dir)) return;

  // ensure migrations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set<string>(
    db.prepare("SELECT name FROM _migrations ORDER BY id").all().map((r: any) => r.name)
  );

  const files = fs.readdirSync(dir).filter(f => f.endsWith(".sql")).sort();
  for (const fname of files) {
    if (applied.has(fname)) continue;
    const sql = fs.readFileSync(path.join(dir, fname), "utf8");
    const tx = db.transaction(() => {
      db.exec(sql);
      db.prepare("INSERT INTO _migrations (name) VALUES (?)").run(fname);
    });
    tx();
    console.log("Applied migration:", fname);
  }
}


export { db, runMigrations };
