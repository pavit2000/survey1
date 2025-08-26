PRAGMA foreign_keys = ON;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- SURVEYS
CREATE TABLE IF NOT EXISTS surveys (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- QUESTIONS
-- options is a JSON array stored as TEXT (e.g., '["A","B","C"]')
CREATE TABLE IF NOT EXISTS questions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  survey_id    INTEGER NOT NULL,
  title        TEXT    NOT NULL,
  description  TEXT,
  type         TEXT    NOT NULL,                  -- text | radio | checkbox | dropdown | number | date
  is_required  INTEGER NOT NULL DEFAULT 0,        -- 0/1 boolean
  options      TEXT    NOT NULL DEFAULT '[]',     -- JSON array string
  position     INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
);

-- ANSWERS
-- stores which USER answered which QUESTION (no separate responses table)
CREATE TABLE IF NOT EXISTS answers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER,
  question_id  INTEGER NOT NULL,
  ans_text     TEXT,                               -- free text or JSON (e.g., '["Asthma"]' for multi-select)
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  UNIQUE (user_id, question_id)                      -- one answer per user per question
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_questions_survey ON questions(survey_id, position, id);
CREATE INDEX IF NOT EXISTS idx_answers_user     ON answers(user_id);
CREATE INDEX IF NOT EXISTS idx_answers_question ON answers(question_id);
