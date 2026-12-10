import * as SQLite from 'expo-sqlite';
import { initDatabase } from './schema';
import { runMigrations } from './migrations';
import { reportServiceError } from '../services/errorReporting';

let db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('adhd-tracker.db');
    initDatabase(db);

    // Run any pending versioned migrations
    try {
      const applied = runMigrations(db);
      if (applied > 0 && __DEV__) {
        console.warn(`[DB] Applied ${applied} migration(s)`);
      }
    } catch (error) {
      reportServiceError(error, 'database', 'runMigrations');
    }
  }
  return db;
}
