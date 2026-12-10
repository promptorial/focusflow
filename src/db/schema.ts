import * as SQLite from 'expo-sqlite';

export function initDatabase(db: SQLite.SQLiteDatabase): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      onboarding_complete  INTEGER NOT NULL DEFAULT 0,
      preferred_theme      TEXT NOT NULL DEFAULT 'system',
      is_premium           INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS routines (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      name          TEXT NOT NULL,
      type          TEXT NOT NULL,
      is_active     INTEGER NOT NULL DEFAULT 1,
      sort_order    INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS routine_steps (
      id            TEXT PRIMARY KEY,
      routine_id    TEXT NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
      title         TEXT NOT NULL,
      estimated_minutes  INTEGER NOT NULL DEFAULT 5,
      sort_order    INTEGER NOT NULL DEFAULT 0,
      is_optional   INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS routine_logs (
      id            TEXT PRIMARY KEY,
      routine_id    TEXT NOT NULL REFERENCES routines(id),
      date          TEXT NOT NULL,
      started_at    TEXT,
      completed_at  TEXT,
      UNIQUE(routine_id, date)
    );

    CREATE TABLE IF NOT EXISTS routine_step_logs (
      id            TEXT PRIMARY KEY,
      routine_log_id TEXT NOT NULL REFERENCES routine_logs(id) ON DELETE CASCADE,
      step_id       TEXT NOT NULL REFERENCES routine_steps(id),
      status        TEXT NOT NULL DEFAULT 'pending',
      actual_minutes REAL,
      started_at    TEXT,
      completed_at  TEXT
    );

    CREATE TABLE IF NOT EXISTS medications (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      name          TEXT NOT NULL,
      generic_name  TEXT NOT NULL,
      dosage_mg     REAL NOT NULL,
      form          TEXT NOT NULL,
      release_type  TEXT NOT NULL,
      curve_shape   TEXT NOT NULL DEFAULT 'fast_rise_fast_decline',
      onset_minutes INTEGER NOT NULL,
      peak_minutes  INTEGER NOT NULL,
      peak_two_minutes INTEGER,
      duration_minutes INTEGER NOT NULL,
      scheduled_time TEXT NOT NULL,
      scheduled_times TEXT,
      is_prn        INTEGER NOT NULL DEFAULT 0,
      is_custom     INTEGER NOT NULL DEFAULT 0,
      is_active     INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medication_logs (
      id            TEXT PRIMARY KEY,
      medication_id TEXT NOT NULL REFERENCES medications(id),
      date          TEXT NOT NULL,
      scheduled_time TEXT NOT NULL DEFAULT '08:00',
      status        TEXT NOT NULL,
      logged_at     TEXT NOT NULL DEFAULT (datetime('now')),
      taken_at      TEXT,
      effectiveness INTEGER,
      notes         TEXT,
      UNIQUE(medication_id, date, scheduled_time)
    );

    CREATE TABLE IF NOT EXISTS side_effects (
      id            TEXT PRIMARY KEY,
      medication_log_id TEXT NOT NULL REFERENCES medication_logs(id),
      effect        TEXT NOT NULL,
      severity      INTEGER NOT NULL,
      logged_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS emotion_logs (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      emotion       TEXT NOT NULL,
      trigger_text  TEXT,
      context       TEXT,
      logged_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS timer_sessions (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      task_name     TEXT,
      estimated_seconds  INTEGER,
      actual_seconds     INTEGER NOT NULL,
      mode          TEXT NOT NULL,
      started_at    TEXT NOT NULL,
      completed_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      title         TEXT NOT NULL,
      energy_level  TEXT,
      urgency       TEXT,
      status        TEXT NOT NULL DEFAULT 'pending',
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at  TEXT
    );

    CREATE TABLE IF NOT EXISTS education_progress (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      module_id     TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'not_started',
      completed_at  TEXT,
      UNIQUE(user_id, module_id)
    );

    CREATE TABLE IF NOT EXISTS accessibility_settings (
      id            TEXT PRIMARY KEY DEFAULT 'default',
      font_scale    TEXT NOT NULL DEFAULT 'default',
      font_weight   TEXT NOT NULL DEFAULT 'regular',
      dyslexia_font INTEGER NOT NULL DEFAULT 0,
      line_spacing  TEXT NOT NULL DEFAULT 'normal',
      letter_spacing TEXT NOT NULL DEFAULT 'normal',
      high_contrast INTEGER NOT NULL DEFAULT 0,
      color_blind_mode TEXT NOT NULL DEFAULT 'none',
      dark_mode     TEXT NOT NULL DEFAULT 'system',
      reduce_transparency INTEGER NOT NULL DEFAULT 0,
      monochrome    INTEGER NOT NULL DEFAULT 0,
      reduce_motion INTEGER NOT NULL DEFAULT 0,
      reduce_complexity INTEGER NOT NULL DEFAULT 0,
      haptic_feedback TEXT NOT NULL DEFAULT 'on',
      tap_target_size TEXT NOT NULL DEFAULT 'normal',
      long_press_delay INTEGER NOT NULL DEFAULT 500,
      screen_reader_optimised INTEGER NOT NULL DEFAULT 0,
      timer_announcement_interval TEXT NOT NULL DEFAULT '30s',
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cycle_logs (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      cycle_start   TEXT NOT NULL,
      cycle_end     TEXT,
      phase         TEXT,
      notes         TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wellness_logs (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      date          TEXT NOT NULL,
      caffeine_mg   REAL,
      exercise_minutes REAL,
      exercise_type TEXT,
      sleep_hours   REAL,
      sleep_quality INTEGER,
      logged_at     TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS family_profiles (
      id            TEXT PRIMARY KEY,
      owner_user_id TEXT NOT NULL,
      name          TEXT NOT NULL,
      relationship  TEXT NOT NULL,
      age           INTEGER,
      has_adhd      INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sharing_links (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      token         TEXT NOT NULL UNIQUE,
      permissions   TEXT NOT NULL DEFAULT 'meds,routine,mood',
      is_active     INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at    TEXT
    );

    CREATE TABLE IF NOT EXISTS calendar_events (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      external_id   TEXT,
      title         TEXT NOT NULL,
      start_time    TEXT NOT NULL,
      end_time      TEXT,
      location      TEXT,
      travel_minutes INTEGER,
      source        TEXT NOT NULL,
      date          TEXT NOT NULL,
      UNIQUE(user_id, external_id)
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name    TEXT NOT NULL,
      record_id     TEXT NOT NULL,
      operation     TEXT NOT NULL,
      payload       TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      synced_at     TEXT
    );

    -- Seed default accessibility settings row if not present
    INSERT OR IGNORE INTO accessibility_settings (id) VALUES ('default');
  `);

  // Safe schema migrations — ALTER TABLE ADD COLUMN is a no-op if column exists in SQLite (wrap in try/catch)
  // Safe schema migrations — ALTER TABLE ADD COLUMN is a no-op if column exists (wrap in try/catch)
  try { db.execSync(`ALTER TABLE tasks ADD COLUMN category TEXT`); } catch {}
  try { db.execSync(`ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'`); } catch {}
}
