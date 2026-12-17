import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(__dirname, '..', 'data', 'taskly.db');

// Ensure data directory exists
import fs from 'fs';
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    due_date    TEXT,
    due_time    TEXT,
    priority    TEXT NOT NULL DEFAULT 'medium',
    category    TEXT NOT NULL DEFAULT '',
    tags        TEXT NOT NULL DEFAULT '[]',
    status      TEXT NOT NULL DEFAULT 'pending',
    subtasks    TEXT NOT NULL DEFAULT '[]',
    notes       TEXT NOT NULL DEFAULT '',
    created_at  TEXT NOT NULL,
    completed_at TEXT,
    "order"     INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS categories (
    id    TEXT PRIMARY KEY,
    name  TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#6366f1',
    icon  TEXT NOT NULL DEFAULT 'tag'
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS daily_stats (
    date      TEXT PRIMARY KEY,
    completed INTEGER NOT NULL DEFAULT 0,
    total     INTEGER NOT NULL DEFAULT 0
  );
`);

// Seed default categories if empty
const catCount = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c;
if (catCount === 0) {
  const insert = db.prepare('INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)');
  const defaults = [
    ['work',     'Work',     '#6366f1', 'briefcase'],
    ['personal', 'Personal', '#10b981', 'user'],
    ['health',   'Health',   '#ef4444', 'heart'],
    ['learning', 'Learning', '#f59e0b', 'book'],
    ['finance',  'Finance',  '#3b82f6', 'dollar-sign'],
  ];
  for (const row of defaults) insert.run(...row);
}

export default db;
