import * as SQLite from 'expo-sqlite';

// Single shared SQLite handle. The mutation queue is the only consumer
// today; reads still live in TanStack Query's AsyncStorage cache.
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS mutation_queue (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  client_mutation_id TEXT NOT NULL UNIQUE,
  kind               TEXT NOT NULL,
  payload            TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'pending',
  attempts           INTEGER NOT NULL DEFAULT 0,
  last_error         TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS mutation_queue_status ON mutation_queue (status, id);
`;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('shubham-erp.db');
      await db.execAsync(SCHEMA);
      return db;
    })();
  }
  return dbPromise;
}
