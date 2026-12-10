// ============================================================
// Database Migration System
// ============================================================
// Versioned, ordered, run-once migrations.
// Each migration runs exactly once, tracked by schema_version table.
// Never modify a past migration — only add new ones.

import * as SQLite from 'expo-sqlite';
import { reportServiceError } from '../services/errorReporting';

interface Migration {
  version: number;
  name: string;
  up: (db: SQLite.SQLiteDatabase) => void;
}

/**
 * All migrations in order. NEVER modify an existing migration.
 * Only append new ones at the end with incrementing version numbers.
 */
const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: (db) => {
      // This is the initial schema — the CREATE TABLE IF NOT EXISTS
      // statements from the original schema.ts. They're safe to re-run.
      // All subsequent changes go in new migrations.
    },
  },
  {
    version: 2,
    name: 'add_task_category_and_priority',
    up: (db) => {
      // Previously done with try/catch ALTER TABLE — now tracked properly
      try {
        db.execSync(`ALTER TABLE tasks ADD COLUMN category TEXT`);
      } catch {
        // Column already exists — that's fine
      }
      try {
        db.execSync(`ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'`);
      } catch {
        // Column already exists — that's fine
      }
    },
  },
  {
    version: 3,
    name: 'add_performance_indexes',
    up: (db) => {
      db.execSync(`
        CREATE INDEX IF NOT EXISTS idx_routine_logs_date
          ON routine_logs(date);

        CREATE INDEX IF NOT EXISTS idx_routine_logs_routine_date
          ON routine_logs(routine_id, date);

        CREATE INDEX IF NOT EXISTS idx_medication_logs_date
          ON medication_logs(date);

        CREATE INDEX IF NOT EXISTS idx_medication_logs_med_date
          ON medication_logs(medication_id, date);

        CREATE INDEX IF NOT EXISTS idx_emotion_logs_user_date
          ON emotion_logs(user_id, logged_at);

        CREATE INDEX IF NOT EXISTS idx_tasks_user_status
          ON tasks(user_id, status);

        CREATE INDEX IF NOT EXISTS idx_timer_sessions_user
          ON timer_sessions(user_id, started_at);
      `);
    },
  },
];

/**
 * Ensure the schema_version tracking table exists.
 */
function ensureVersionTable(db: SQLite.SQLiteDatabase): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version    INTEGER PRIMARY KEY,
      name       TEXT NOT NULL,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/**
 * Get the current schema version.
 */
function getCurrentVersion(db: SQLite.SQLiteDatabase): number {
  const row = db.getFirstSync<{ version: number }>(
    'SELECT MAX(version) as version FROM schema_version'
  );
  return row?.version ?? 0;
}

/**
 * Run all pending migrations in order.
 * Returns the number of migrations applied.
 */
export function runMigrations(db: SQLite.SQLiteDatabase): number {
  ensureVersionTable(db);
  const currentVersion = getCurrentVersion(db);

  const pending = MIGRATIONS.filter((m) => m.version > currentVersion);
  if (pending.length === 0) return 0;

  let applied = 0;

  for (const migration of pending) {
    try {
      migration.up(db);
      db.runSync(
        'INSERT INTO schema_version (version, name) VALUES (?, ?)',
        [migration.version, migration.name]
      );
      applied++;
    } catch (error) {
      reportServiceError(error, 'migrations', `migration_${migration.version}_${migration.name}`);
      // Stop on first failed migration — don't skip ahead
      throw new Error(
        `Migration ${migration.version} (${migration.name}) failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  return applied;
}
